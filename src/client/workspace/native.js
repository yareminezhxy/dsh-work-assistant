    function nativeWorkspaceIdentity(item) {
      if (!item?.workspaceId) return null
      return { workspaceId: item.workspaceId, path: item.path, defaultEnvironmentId: item.defaultEnvironmentId }
    }

    function prepareNativeWorkspaceAction(snapshot, sessions, id, expected) {
      if (!Array.isArray(snapshot?.items) || !sessions?.byId ||
          (snapshot.phase && snapshot.phase !== 'ready')) return { ok: false, reason: 'snapshot' }
      const current = snapshot.items.find(item => item.workspaceId === id)
      if (!current || expected?.workspaceId !== id || !expected.path || !expected.defaultEnvironmentId ||
          current.path !== expected.path || current.defaultEnvironmentId !== expected.defaultEnvironmentId) {
        return { ok: false, reason: 'stale' }
      }
      return { ok: true, workspace: current }
    }

    function validateNativeOpenSession(snapshot, sessions, id, sessionId, expected) {
      const result = prepareNativeWorkspaceAction(snapshot, sessions, id, expected)
      if (!result.ok) return result
      const archived = snapshot.archivedSessionIds
      if (archived?.includes?.(sessionId) || archived?.has?.(sessionId)) return { ok:false, reason:'archived' }
      if (!result.workspace.sessionIds?.includes(sessionId) ||
          !Object.hasOwn(sessions.byId, sessionId) || !sessions.byId[sessionId]) return { ok:false, reason:'notVisible' }
      return { ok:true }
    }

    async function waitForNativeSessionVisible({ workspaces, sessions, workspaceId, sessionId, expectedWorkspace, signal, timeoutMs = 2500 }) {
      const end = Date.now() + timeoutMs
      while (!signal?.aborted) {
        const result = validateNativeOpenSession(workspaces.list.getSnapshot(), sessions.list.getSnapshot(),
          workspaceId, sessionId, expectedWorkspace)
        if (result.ok || result.reason !== 'notVisible') return result
        if (Date.now() >= end) return { ok:false, reason:'timeout' }
        await new Promise(resolve => setTimeout(resolve, 60))
      }
      return { ok:false, reason:'cancelled' }
    }

    function isNativeSessionId(id) { return typeof id === 'string' && id.trim().length > 0 }
    function normalizeNativeError(error) { return typeof error?.message === 'string' ? error.message : '' }

    function shortSessionId(id) {
      const text = typeof id === 'string' ? id : String(id == null ? '' : id)
      return text.length > 8 ? text.slice(-8) : text
    }

    function sessionUpdatedTime(summary) {
      const value = summary && summary.updatedAt
      if (typeof value === 'number' && Number.isFinite(value)) return value
      if (typeof value === 'string') {
        const time = Date.parse(value)
        if (Number.isFinite(time)) return time
      }
      return 0
    }

    function nativeSessionTitle(summary, id) {
      if (summary) {
        if (typeof summary.title === 'string' && summary.title.trim()) return summary.title.trim()
        const title = summary.projectionValues?.title ?? summary.projections?.values?.title
        if (typeof title === 'string' && title.trim()) return title.trim()
      }
      return shortSessionId(id)
    }

    function nativeVisibleSessions(selected, archived, byId) {
      const ids = Array.isArray(selected?.sessionIds) ? selected.sessionIds : []
      const hidden = archived instanceof Set ? archived : new Set(Array.isArray(archived) ? archived : [])
      return [...new Set(ids)]
        .filter(id => typeof id === 'string' && id && !hidden.has(id) && Object.hasOwn(byId, id) && byId[id])
        .sort((a, b) => sessionUpdatedTime(byId[b]) - sessionUpdatedTime(byId[a]))
    }

    function NativeWorkspaceBrowser({ t, linkedRemote, sessions = {}, workspaces = {}, uiWorkspace }) {
      const workspaceSnapshot = useObservable(workspaces.list)
      const sessionSnapshot = useObservable(sessions.list)
      const [open, setOpen] = useState(false)
      const [selectedId, setSelectedId] = useState(linkedRemote?.workspaceId || '')
      const [showAll, setShowAll] = useState(false)
      const [pendingAction, setPendingAction] = useState('')
      const [notice, setNotice] = useState(null)
      const actionLockRef = useRef(false)
      const mountedRef = useRef(true)
      const abortRef = useRef(null)
      useEffect(() => {
        mountedRef.current = true
        return () => {
          mountedRef.current = false
          const controller = abortRef.current
          abortRef.current = null
          if (controller) {
            try { controller.abort() } catch {}
          }
        }
      }, [])
      const items = workspaceSnapshot && Array.isArray(workspaceSnapshot.items)
        ? workspaceSnapshot.items.filter(item => item && typeof item === 'object' && item.workspaceId != null)
        : []
      const selected = items.find(item => String(item.workspaceId) === selectedId) || items[0] || null
      const byId = sessionSnapshot?.byId ?? {}
      const sortedIds = open ? nativeVisibleSessions(selected, workspaceSnapshot?.archivedSessionIds, byId) : []
      const activeFeishuId = linkedRemote?.workspaceId === selected?.workspaceId ? linkedRemote?.sessionId : null
      const shownIds = showAll ? sortedIds : sortedIds.slice(0, 5)
      if (!showAll && activeFeishuId && sortedIds.includes(activeFeishuId) && !shownIds.includes(activeFeishuId)) {
        shownIds.unshift(activeFeishuId)
      }
      const selectedKeyRef = useRef('')
      selectedKeyRef.current = selected ? String(selected.workspaceId) : ''
      const navigationAvailable = Boolean(uiWorkspace && typeof uiWorkspace.openSession === 'function')
      const workspaceLabel = item => {
        if (typeof item.title === 'string' && item.title.trim()) return item.title.trim()
        if (typeof item.path === 'string' && item.path.trim()) return item.path.trim()
        return String(item.workspaceId)
      }
      const reasonNotice = reason => {
        const key = reason === 'snapshot' ? 'native.invalidSnapshot'
          : reason === 'stale' || reason === 'changed' ? 'native.stale'
          : reason === 'archived' || reason === 'notVisible' || reason === 'membership' ? 'native.notVisible'
          : 'native.verifyTimeout'
        return { kind: 'error', text: t(key) }
      }
      async function withNativeAction(kind, errorKey, work) {
        if (actionLockRef.current) return
        actionLockRef.current = true
        setPendingAction(kind)
        setNotice(null)
        const controller = typeof AbortController === 'function' ? new AbortController() : null
        abortRef.current = controller
        try {
          await work(controller)
        } catch (error) {
          if (mountedRef.current) {
            setNotice({
              kind: 'error',
              text: t(errorKey, { message: normalizeNativeError(error) || t('native.unknownError') }),
            })
          }
        } finally {
          if (abortRef.current === controller) abortRef.current = null
          actionLockRef.current = false
          if (mountedRef.current) setPendingAction('')
        }
      }
      async function openNativeSession(sessionId) {
        if (!isNativeSessionId(sessionId)) {
          if (mountedRef.current) setNotice({ kind: 'error', text: t('native.notVisible') })
          return
        }
        await withNativeAction('open:' + sessionId, 'native.openFailed', async () => {
          if (!uiWorkspace || typeof uiWorkspace.openSession !== 'function') {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.navigationUnavailable') })
            return
          }
          if (!selected) {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          const expectedWorkspace = nativeWorkspaceIdentity(selected)
          const workspaceSnapshotNow = workspaces.list.getSnapshot()
          const sessionSnapshotNow = sessions.list.getSnapshot()
          const check = validateNativeOpenSession(
            workspaceSnapshotNow, sessionSnapshotNow, selected.workspaceId, sessionId, expectedWorkspace)
          if (!check.ok) {
            if (mountedRef.current) setNotice(reasonNotice(check.reason))
            return
          }
          if (!mountedRef.current) return
          await uiWorkspace.openSession(sessionId)
          if (mountedRef.current) setNotice({ kind: 'success', text: t('native.opened') })
        })
      }
      async function createNativeSession() {
        await withNativeAction('create', 'native.createFailed', async controller => {
          if (!uiWorkspace || typeof uiWorkspace.openSession !== 'function') {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.navigationUnavailable') })
            return
          }
          if (!selected) {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          if (typeof sessions.create !== 'function') {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.createUnavailable') })
            return
          }
          const workspaceId = selected.workspaceId
          const expectedWorkspace = nativeWorkspaceIdentity(selected)
          const selectionKey = selectedKeyRef.current
          if (!expectedWorkspace || workspaceId == null) {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          const workspaceSnapshotNow = workspaces.list.getSnapshot()
          const sessionSnapshotNow = sessions.list.getSnapshot()
          const prepared = prepareNativeWorkspaceAction(
            workspaceSnapshotNow, sessionSnapshotNow, workspaceId, expectedWorkspace)
          if (!prepared.ok) {
            if (mountedRef.current) setNotice(reasonNotice(prepared.reason))
            return
          }
          let createdId
          try {
            createdId = await sessions.create({ workspaceId })
          } catch (error) {
            if (mountedRef.current) {
              setNotice({
                kind: 'error',
                text: t('native.createFailed', {
                  message: normalizeNativeError(error) || t('native.unknownError'),
                }),
              })
            }
            return
          }
          if (!mountedRef.current) return
          if (!isNativeSessionId(createdId)) {
            setNotice({ kind: 'error', text: t('native.createInvalid') })
            return
          }
          for (const source of [sessions, workspaces]) {
            Promise.resolve().then(() => source.refresh?.()).catch(() => {})
          }
          if (!mountedRef.current) return
          if (selectedKeyRef.current !== selectionKey) {
            setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          const waitResult = await waitForNativeSessionVisible({
            workspaces, sessions, workspaceId, sessionId: createdId,
            expectedWorkspace, signal: controller ? controller.signal : undefined,
          })
          if (!mountedRef.current) return
          if (controller && controller.signal.aborted) return
          if (!waitResult || !waitResult.ok) {
            setNotice(reasonNotice(waitResult ? waitResult.reason : 'timeout'))
            return
          }
          if (selectedKeyRef.current !== selectionKey) {
            setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          const workspaceSnapshotAfter = workspaces.list.getSnapshot()
          const sessionSnapshotAfter = sessions.list.getSnapshot()
          const confirmed = validateNativeOpenSession(
            workspaceSnapshotAfter, sessionSnapshotAfter, workspaceId, createdId, expectedWorkspace)
          if (!confirmed.ok) {
            setNotice(reasonNotice(confirmed.reason))
            return
          }
          if (!mountedRef.current) return
          await uiWorkspace.openSession(createdId)
          if (mountedRef.current) setNotice({ kind: 'success', text: t('native.opened') })
        })
      }
      return h('section', { className: 'wa-card wa-task' },
        h('button', {
          type: 'button', className: 'wa-task-head', 'aria-expanded': open,
          'aria-label': t('native.expand'),
          onClick: () => setOpen(value => !value),
        },
        h('span', { className: 'wa-task-copy' },
          h('span', { className: 'wa-meta' }, t('native.subtitle')),
          h('strong', null, t('native.title'))),
        h('span', { 'aria-hidden': true }, open ? '−' : '+')),
        open ? h('div', { className: 'wa-task-body' },
          h('div', { className: 'wa-stack' },
            h('p', { className: 'wa-meta' }, t('native.readonly')),
            notice ? h(NoticeBar, { t, notice, onClose: () => setNotice(null) }) : null,
            !navigationAvailable ? h('p', { className: 'wa-meta' }, t('native.navigationUnavailable')) : null,
            !items.length
              ? h('div', { className: 'wa-empty wa-empty-compact' }, t('native.emptyWorkspaces'))
              : h(React.Fragment, null,
                h('select', {
                  className: 'wa-select', disabled: Boolean(pendingAction), value: selected ? String(selected.workspaceId) : '',
                  'aria-label': t('native.select'),
                  onChange: event => { setSelectedId(event.target.value); setShowAll(false); setNotice(null) },
                }, items.map(item => h('option', { key: String(item.workspaceId), value: String(item.workspaceId) },
                  workspaceLabel(item)))),
                selected && typeof selected.path === 'string' && selected.path
                  ? h('p', { className: 'wa-meta' }, selected.path)
                  : null,
                selected ? h('div', { className: 'wa-form-actions' },
                  ActionButton({
                    small: true, variant: 'primary', disabled: !navigationAvailable || Boolean(pendingAction),
                    onClick: () => { void createNativeSession() },
                  }, pendingAction === 'create' ? t('native.creating') : t('native.new'))) : null,
                h('p', { className: 'wa-meta' }, t('native.count', { n: sortedIds.length })),
                sortedIds.length
                  ? h(React.Fragment, null,
                    h('span', { className: 'wa-card-title' }, t('native.recent')),
                    h('ul', { className: 'wa-reminder-list' },
                      shownIds.map(id => {
                        const summary = byId ? byId[id] : undefined
                        const running = Boolean(summary && summary.running)
                        const title = nativeSessionTitle(summary, id)
                        const opening = pendingAction === 'open:' + id
                        return h('li', { key: String(id), className: 'wa-reminder-row' },
                          h('span', { className: 'wa-reminder-main' },
                            h('span', { className: 'wa-reminder-title' }, title),
                            sessionUpdatedTime(summary) ? h('span', {className:'wa-meta'}, ' · ' + formatDateTime(sessionUpdatedTime(summary), t)) : null),
                          h('div', { className: 'wa-form-actions' },
                            id === activeFeishuId ? h('span', { className: 'wa-meta' }, t('native.feishu')) : null,
                            running ? h('span', { className: 'wa-badge wa-badge-accent' }, t('native.running')) : null,
                            ActionButton({
                              small: true, disabled: !navigationAvailable || Boolean(pendingAction),
                              'aria-label': t('native.openSession', { title }),
                              onClick: () => { void openNativeSession(id) },
                            }, opening ? t('native.opening') : t('native.open'))))
                      })),
                    sortedIds.length > 5
                      ? h('div', { className: 'wa-form-actions' },
                        ActionButton({ small: true, onClick: () => setShowAll(value => !value) },
                          showAll ? t('native.less') : t('native.more')))
                      : null)
                  : h('div', { className: 'wa-empty wa-empty-compact' }, t('native.emptySessions'))))
          )
        : null)
    }
