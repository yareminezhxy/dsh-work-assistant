    function WorkAssistantChatPage(props) {
      const t = props.t
      const sessions = props.sessions
      const workspaces = props.workspaces
      const uiSession = props.uiSession
      const uiWorkspace = props.uiWorkspace
      const remote = props.remote
      const [state, setState] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState('')
      const [busy, setBusy] = useState('')
      const [notice, setNotice] = useState(null)
      const [view, setView] = useState('chat')
      const [activeId, setActiveId] = useState(null)
      useEffect(()=>{
        if (activeId && state?.remote?.segments?.includes(activeId)) setActiveId(state.remote.sessionId)
      },[state,activeId])
      const [draft, setDraft] = useState('')
      const [memoryFilter, setMemoryFilter] = useState('all')
      const [memoryLibrary, setMemoryLibrary] = useState('')
      const [reminderPrefill, setReminderPrefill] = useState(null)
      const busyRef = useRef(false)
      const selectionInitialized = useRef(false)
      const remoteEnabled = Boolean(state && state.remote && state.remote.enabled)

      const load = useCallback(async () => {
        setLoading(true)
        setLoadError('')
        try {
          const response = await fetchAssistantState()
          const next = response.state
          setState(next)
          if (next.notice) setNotice({ kind: 'error', text: next.notice })
          return { ok: true }
        } catch (error) {
          const message = error && error.code === 'network'
            ? t('error.network')
            : (error && error.message) || t('loadError')
          setLoadError(message)
          return { ok: false, message }
        } finally {
          setLoading(false)
        }
      }, [t])

      useEffect(() => { void load() }, [load])

      const watch = state?.sync?.watch
      const autoCheck = Boolean(watch?.enabled && watch.available)
      const inSync = view === 'sync'
      const refreshVersion = useCallback(async reason => {
        if (busyRef.current) return
        try {
          const { state: next } = await performAssistantAction('sync-check', { reason })
          if (busyRef.current) return
          setState(prev => {
            const old = prev?.sync?.watch
            const fresh = next.sync?.watch
            if (!old || !fresh || old.url !== fresh.url || old.branch !== fresh.branch ||
              old.enabled !== fresh.enabled || old.minutes !== fresh.minutes ||
              (old.checkedAt && fresh.checkedAt && old.checkedAt > fresh.checkedAt)) return prev
            return { ...prev, sync: { ...prev.sync, watch: fresh, dirty: next.sync.dirty } }
          })
        } catch {
          setState(prev => prev?.sync?.watch ? { ...prev, sync: { ...prev.sync,
            watch: { ...prev.sync.watch, checking: false, state: 'error' } } } : prev)
        }
      }, [])
      useEffect(() => {
        if (autoCheck && !inSync) void refreshVersion('open')
      }, [autoCheck, watch?.minutes, watch?.url, watch?.branch, refreshVersion])
      useEffect(() => {
        if (inSync && autoCheck) void refreshVersion('open')
      }, [inSync, autoCheck, watch?.minutes, watch?.url, watch?.branch, refreshVersion])
      useEffect(() => {
        if (!autoCheck) return
        // The Host also checks while the panel is closed. Reuse that result
        // when it is fresher, and retry shortly if another action was busy.
        const due = Date.parse(watch.checkedAt || '') + watch.minutes * 60000
        const delay = Number.isFinite(due) ? Math.max(15000, due - Date.now() + 1000) : 30000
        let timer
        const tick = () => { void refreshVersion('due') }
        const first = setTimeout(() => {
          tick()
          timer = setInterval(tick, 60000)
        }, delay)
        return () => { clearTimeout(first); clearInterval(timer) }
      }, [autoCheck, watch?.checkedAt, watch?.minutes, refreshVersion])

      useEffect(() => {
        if (view !== 'remote' && !(view === 'chat' && remoteEnabled)) return undefined
        let stopped = false
        const refresh = async () => {
          try {
            const response = await fetchAssistantState()
            if (!stopped) setState(response.state)
          } catch {}
        }
        const timer = setInterval(() => { void refresh() }, 1500)
        void refresh()
        return () => {
          stopped = true
          clearInterval(timer)
        }
      }, [view, remoteEnabled])

      useEffect(() => {
        if (!notice || notice.kind !== 'success') return undefined
        const timer = setTimeout(() => setNotice(null), 4800)
        return () => clearTimeout(timer)
      }, [notice])

      useEffect(() => {
        if (!state || selectionInitialized.current) return
        selectionInitialized.current = true
        const conversations = state.conversations.slice()
          .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
        if (conversations.length > 0) setActiveId(conversations[0].id)
      }, [state])

      const applyAction = useCallback(async (key, action, payload, successMessage) => {
        if (busyRef.current) return { ok: false, error: t('loadError') }
        busyRef.current = true
        setBusy(key)
        setNotice(null)
        try {
          const response = await performAssistantAction(action, payload)
          const next = response.state
          setState(next)
          if (successMessage) {
            const text = typeof successMessage === 'function'
              ? successMessage(next, response.outcome)
              : successMessage
            if (text) setNotice({ kind: 'success', text })
          }
          return { ok: true, state: next, outcome: response.outcome }
        } catch (error) {
          const message = error && error.code === 'network'
            ? t('error.network')
            : (error && error.message) || t('loadError')
          setNotice({ kind: 'error', text: message })
          if (action === 'sync-preview' || action === 'sync-confirm') {
            try {
              const response = await fetchAssistantState()
              setState(previous => previous && ({ ...previous, sync: response.state.sync }))
            } catch { /* Preserve the original error. */ }
          }
          return { ok: false, error: message }
        } finally {
          busyRef.current = false
          setBusy('')
        }
      }, [t])

      const runAction = useCallback(async (key, action, payload, successMessage) => {
        return (await applyAction(key, action, payload, successMessage)).ok
      }, [applyAction])

      const openSettings = useCallback((target = 'memory') => {
        if (target === 'memory') setMemoryFilter('all')
        setMemoryLibrary('')
        setReminderPrefill(null)
        setNotice(null)
        setView(target)
      }, [])
      const openPendingMemory = useCallback(libraryKey => {
        setMemoryFilter('pending')
        setMemoryLibrary(typeof libraryKey === 'string' ? libraryKey : '')
        setReminderPrefill(null)
        setNotice(null)
        setView('memory')
      }, [])
      const openReviewReminder = useCallback((goal) => {
        setReminderPrefill({
          title: t('growth.reminderTitle', { title: goal.title }),
          note: t('growth.reminderNote', { title: goal.title }),
          repeat: 'daily',
          time: '20:00',
        })
        setNotice(null)
        setView('reminders')
      }, [t])
      const selectSettingsView = useCallback((nextView) => {
        if (nextView !== 'reminders') setReminderPrefill(null)
        setNotice(null)
        setView(nextView)
      }, [])
      const backToChat = useCallback(() => {
        setReminderPrefill(null)
        setNotice(null)
        setView('chat')
      }, [])
      const openRemoteSession = useCallback(id => {
        const sessionId = id || state?.remote?.sessionId
        if (!sessionId) return
        setActiveId(sessionId)
        setNotice(null)
        setView('chat')
      }, [state])
      if (!state && loading) {
        return h('div', { className: 'wa-root wa-page' },
          h('div', { className: 'wa-shell' },
            h('div', { className: 'wa-loading', role: 'status' },
              h('span', { className: 'wa-spinner', 'aria-hidden': true }),
              h('span', null, t('loading')))))
      }
      if (!state) {
        return h('div', { className: 'wa-root wa-page' },
          h('div', { className: 'wa-shell' },
            h('div', { className: 'wa-error-page', role: 'alert' },
              h('div', { className: 'wa-error-mark', 'aria-hidden': true }, '!'),
              h('p', null, loadError || t('loadError')),
              ActionButton({ variant: 'primary', onClick: () => { void load() } }, t('common.retry')))))
      }

      if (view !== 'chat') {
        return h(SettingsView, {
          t, state, activeId, view, onSelectView: selectSettingsView,
          sessions, workspaces, uiWorkspace,
          busy, runAction, applyAction, setState, notice, setNotice,
          memoryFilter, setMemoryFilter, memoryLibrary, setMemoryLibrary,
          onBack: backToChat, onReviewReminder: openReviewReminder, reminderPrefill,
          onOpenRemoteSession: openRemoteSession,
        })
      }
      return h('div', { className: 'wa-root wa-chat-root' },
        h(ChatView, {
          t, state, sessions, workspaces, uiSession, remote, activeId, setActiveId, draft, setDraft,
          applyAction, notice, setNotice,
          onOpenSettings: openSettings, onOpenPendingMemory: openPendingMemory,
        }))
    }
