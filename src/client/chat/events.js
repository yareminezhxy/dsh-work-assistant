    function chatBlocksText(content) {
      if (!Array.isArray(content)) return ''
      return content.map(block => {
        if (!block || typeof block !== 'object') return ''
        if (block.type === 'text') return typeof block.text === 'string' ? block.text : ''
        if (block.type === 'image') return '[图片]'
        if (block.type === 'file') return '[文件]'
        return ''
      }).join('')
    }

    function chatReasoningText(content) {
      if (!Array.isArray(content)) return ''
      return content.filter(block => block && block.type === 'reasoning')
        .map(block => typeof block.text === 'string' ? block.text : '')
        .join('')
    }

    function buildChatItems(entries) {
      const items = []
      const tools = new Map()
      for (const entry of entries || []) {
        if (!entry || entry.type !== 'event') continue
        const event = entry.event
        if (!event || !event.data) continue
        const data = event.data
        if (event.type === 'user/message') {
          if (data.source && data.source.kind === 'user') {
            const quoted = data.content?.find?.((b,i)=>i>0 && b.text?.startsWith?.('\n\n[WA-HISTORY]'))
            let sources=[]
            if (quoted) {
              try {
                const parsed=JSON.parse(quoted.text.split('\n').at(-1))
                if (Array.isArray(parsed)) sources=parsed.filter(x=>Number.isInteger(x?.seq) && Number.isInteger(x.segment) && typeof x.text==='string').slice(0,3)
              } catch {}
            }
            const visible=Array.isArray(data.content)?data.content.filter((b,i)=>b!==quoted && !(i>0 && (b.text?.startsWith?.('\n\n本轮为飞书') || b.text?.startsWith?.('\n\n本轮飞书任务。')))):data.content
            const text = chatBlocksText(visible).trim()
            if (text.length > 0) items.push({ kind: 'user', id: `u-${event.seq}`, text, sources, time: event.time })
          }
          continue
        }
        if (event.type === 'assistant/message') {
          const content = data.message && data.message.content
          const text = chatBlocksText(content).trim()
          const reasoning = chatReasoningText(content).trim()
          if (text.length > 0 || reasoning.length > 0) {
            items.push({
              kind: 'assistant', id: `a-${event.seq}`, text, reasoning,
              interrupted: data.interrupted === true, turn: data.turn, step: data.step, time: event.time,
            })
          }
          continue
        }
        if (event.type === 'tool/call') {
          const item = {
            kind: 'tool', id: `t-${event.seq}`,
            callId: data.callId, name: typeof data.name === 'string' ? data.name : 'tool',
            status: 'running', time: event.time,
          }
          items.push(item)
          tools.set(data.callId, item)
          continue
        }
        if (event.type === 'tool/result') {
          const callId = data.message && (data.message.toolCallId
            || (data.message.source && data.message.source.callId))
          const item = tools.get(callId)
          if (item) item.status = data.message && data.message.isError ? 'error' : 'done'
          continue
        }
        if (event.type === 'turn/end') {
          const reason = data.reason
          if (!reason) continue
          if (reason.kind === 'error') {
            const failure = reason.error || {}
            items.push({
              kind: 'error', id: `e-${event.seq}`,
              text: typeof failure.message === 'string' ? failure.message : '',
              code: typeof failure.code === 'string' ? failure.code : undefined,
              time: event.time,
            })
          } else if (reason.kind === 'interrupted') {
            items.push({ kind: 'error', id: `e-${event.seq}`, text: '', code: 'INTERRUPTED', time: event.time })
          }
        }
      }
      return items
    }

    function liveFromEntries(entries, items) {
      let text = ''
      let reasoning = ''
      const committed = new Set((items || []).filter(item => item.kind === 'assistant')
        .map(item => `${item.turn}:${item.step}`))
      for (const entry of entries || []) {
        if (!entry || entry.type !== 'transient' || !entry.event) continue
        if (entry.event.type !== 'assistant/live-chunk') continue
        const data = entry.event.data
        const chunk = data && data.chunk
        if (!chunk) continue
        if (data && committed.has(`${data.turn}:${data.step}`)) continue
        if (chunk.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text
        else if (chunk.type === 'reasoning-delta' && typeof chunk.text === 'string') reasoning += chunk.text
      }
      return { text, reasoning }
    }

    function useRetainedChatSession(sessions, sessionId) {
      const [current, setCurrent] = useState({ sessionId: null, status: 'idle', binding: null, error: '' })

      useEffect(() => {
        if (!sessionId) {
          setCurrent({ sessionId: null, status: 'idle', binding: null, error: '' })
          return undefined
        }
        let active = true
        let reference
        setCurrent({ sessionId, status: 'loading', binding: null, error: '' })
        try {
          reference = sessions.retain(sessionId, {
            source: 'workAssistant', connection: true, facets: { conversation: true },
          })
        } catch (error) {
          setCurrent({
            sessionId, status: 'error', binding: null,
            error: error && error.message ? error.message : String(error),
          })
          return undefined
        }
        reference.ready.then(() => {
          if (active) setCurrent({ sessionId, status: 'ready', binding: reference.binding, error: '' })
        }, error => {
          if (active) {
            setCurrent({
              sessionId, status: 'error', binding: null,
              error: error && error.message ? error.message : String(error),
            })
          }
        })
        return () => {
          active = false
          try { reference.release() } catch {}
        }
      }, [sessions, sessionId])

      const matches = current.sessionId === sessionId
      const binding = matches ? current.binding : null
      const sessionSnapshot = useObservable(binding ? binding.session : undefined)
      const eventWindow = useObservable(binding ? binding.eventSource : undefined)
      return {
        status: matches ? current.status : (sessionId ? 'loading' : 'idle'),
        error: matches ? current.error : '',
        binding,
        sessionSnapshot,
        eventWindow,
      }
    }

    function conversationTitleFromText(text) {
      const clean = text.replace(/\s+/g, ' ').trim()
      if (clean.length === 0) return ''
      return clean.length > 28 ? `${clean.slice(0, 27)}…` : clean
    }
