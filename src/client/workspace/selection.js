    function chooseWorkAssistantCwd(workspacesSnapshot) {
      const items = workspacesSnapshot && Array.isArray(workspacesSnapshot.items) ? workspacesSnapshot.items : []
      const candidates = items.filter(item => item && typeof item.path === 'string'
        && item.path.startsWith('/') && item.path !== '/')
      if (candidates.length === 0) return undefined
      const ranked = candidates.slice().sort((left, right) => {
        const leftCount = Array.isArray(left.sessionIds) ? left.sessionIds.length : 0
        const rightCount = Array.isArray(right.sessionIds) ? right.sessionIds.length : 0
        if (rightCount !== leftCount) return rightCount - leftCount
        const leftUpdated = Date.parse(left.updatedAt || '')
        const rightUpdated = Date.parse(right.updatedAt || '')
        if (Number.isFinite(leftUpdated) && Number.isFinite(rightUpdated) && rightUpdated !== leftUpdated) {
          return rightUpdated - leftUpdated
        }
        return left.path.length - right.path.length
      })
      return ranked[0].path
    }

    function waitForWorkspaceSnapshot(workspaces, timeoutMs = 1800) {
      const source = workspaces && workspaces.list
      if (!source || typeof source.getSnapshot !== 'function') return Promise.resolve(undefined)
      let current
      try {
        current = source.getSnapshot()
      } catch {
        return Promise.resolve(undefined)
      }
      if (current && current.phase === 'ready') return Promise.resolve(current)
      return new Promise(resolve => {
        let settled = false
        let unsubscribe = () => {}
        let timer
        const finish = snapshot => {
          if (settled) return
          settled = true
          if (timer !== undefined) clearTimeout(timer)
          try { unsubscribe() } catch {}
          resolve(snapshot)
        }
        const check = () => {
          try {
            const snapshot = source.getSnapshot()
            if (snapshot && snapshot.phase === 'ready') finish(snapshot)
          } catch {
            finish(current)
          }
        }
        timer = setTimeout(() => {
          try { finish(source.getSnapshot()) } catch { finish(current) }
        }, timeoutMs)
        let off
        try {
          if (typeof source.subscribe === 'function') off = source.subscribe(check)
        } catch {}
        if (typeof off === 'function') {
          if (settled) {
            try { off() } catch {}
          } else {
            unsubscribe = off
          }
        }
        check()
      })
    }
