    function installStyles() {
      const style = document.createElement('style')
      style.setAttribute('data-plugin', '@local/dsh-work-assistant')
      style.textContent = CSS_TEXT
      document.head.appendChild(style)
      return () => style.remove()
    }

    function buildRemotePendingPayload(pending) {
      if (pending.kind === 'approval') {
        return {
          kind: 'approval',
          callId: typeof pending.callId === 'string' ? pending.callId : '',
          toolName: typeof pending.toolName === 'string' ? pending.toolName : '',
          reason: pendingApprovalReason(pending, 'zh-CN'),
        }
      }
      const questions = Array.isArray(pending.questions) ? pending.questions.map(question => ({
        id: typeof question.id === 'string' ? question.id : '',
        header: typeof question.header === 'string' ? question.header : '',
        question: typeof question.question === 'string' ? question.question : '',
        detail: typeof question.detail === 'string' ? question.detail : '',
        multiSelect: question.multiSelect === true,
        options: Array.isArray(question.options) ? question.options.map(option => ({
          label: typeof option?.label === 'string' ? option.label : '',
          description: typeof option?.description === 'string' ? option.description : '',
        })) : [],
      })) : []
      return {
        kind: pending.kind === 'plan-review' ? 'plan-review' : 'question',
        callId: typeof pending.callId === 'string' ? pending.callId : '',
        questions,
      }
    }

    /**
     * Background bridge for pending approvals/questions. DSH's native client
     * waterfall remains the owner of each pending card; this root-level effect
     * only publishes the pending to the Host so Feishu can ask, and applies an
     * answer returned over Feishu. It works while the Work Assistant panel is
     * closed, as long as the DSH Web UI is loaded.
     */
    function installRemotePendingBridge(ctx) {
      if (!ctx.uiSession || !ctx.uiSession.pendingInteractions) return () => {}
      let stopped = false
      const observed = new Map()
      const handled = new Set()
      const tick = async () => {
        if (stopped) return
        let payload
        try {
          payload = await fetchAssistantState()
        } catch {
          return
        }
        const state = payload && payload.state ? payload.state : {}
        const runtime = state.remoteRuntime || {}
        if (!runtime.enabled) return
        const ids = new Set([state.remote?.sessionId, ...(runtime.projectSessions || [])].filter(Boolean))
        for (const id of observed.keys()) if (!ids.has(id)) observed.delete(id)
        await Promise.all([...ids].map(async sessionId => {
          if (!observed.has(sessionId)) observed.set(sessionId, new Map())
          const seen = observed.get(sessionId)
          const source = ctx.uiSession && ctx.uiSession.pendingInteractions
          const snapshot = source && typeof source.getSnapshot === 'function' ? source.getSnapshot() : undefined
          const pending = snapshot && typeof snapshot.get === 'function' ? snapshot.get(sessionId) : undefined
          let descriptorKey = ''
          if (pending && pending.kind === 'approval') {
            const identity = typeof pending.key === 'string' && pending.key.length > 0
              ? pending.key : (pending.callId || pending.toolName || 'unknown')
            descriptorKey = `approval:${identity}`
          } else if (pending && (pending.kind === 'question' || pending.kind === 'plan-review')) {
            const identity = typeof pending.key === 'string' && pending.key.length > 0
              ? pending.key : (pending.callId || 'unknown')
            descriptorKey = `${pending.kind}:${identity}`
          }

          const hostPending = descriptorKey
            ? (Array.isArray(runtime.pending) ? runtime.pending.filter(row => row.sessionId === sessionId) : []).find(item => item.key === descriptorKey
              && (item.state === 'waiting' || item.state === 'answered'))
            : undefined
          const observation = seen.get(descriptorKey)
          const mustRegister = Boolean(pending && descriptorKey
            && (!observation || (observation.registered && !hostPending)))
          if (mustRegister) {
            try {
              const response = await performAssistantAction('remote-pending', {
                ...buildRemotePendingPayload(pending),
                sessionId,
                key: descriptorKey,
              })
              const code = response && response.outcome ? response.outcome.code : null
              seen.set(descriptorKey, { registered: Boolean(code), code: code || null })
            } catch {
              return
            }
          }

          for (const item of Array.isArray(runtime.pending) ? runtime.pending.filter(row => row.sessionId === sessionId) : []) {
            if (item.state !== 'answered' || !item.answer || !pending) continue
            if (item.key !== descriptorKey) continue
            const handledKey = `${item.id}:${item.answer}`
            if (handled.has(handledKey)) continue
            try {
              if (item.kind === 'approval' && (item.answer === 'allowed-once' || item.answer === 'rejected')) {
                await pending.answer(item.answer)
              } else if (item.kind === 'question' && Array.isArray(item.answers)) {
                await pending.answer({ answers: item.answers })
              } else {
                continue
              }
              handled.add(handledKey)
              await performAssistantAction('remote-pending-consumed', { id: item.id })
            } catch {
              // A newer pending or a locally answered interaction can invalidate this item.
            }
          }

          for (const item of Array.isArray(runtime.pending) ? runtime.pending.filter(row => row.sessionId === sessionId) : []) {
            if (item.state !== 'waiting' || item.key === descriptorKey) continue
            try {
              await performAssistantAction('remote-pending-dismiss', { id: item.id })
            } catch {}
          }
          if (!pending) seen.clear()
        }))
      }
      const timer = setInterval(() => { void tick() }, 2000)
      setTimeout(() => { void tick() }, 1200)
      return () => {
        stopped = true
        clearInterval(timer)
      }
    }
