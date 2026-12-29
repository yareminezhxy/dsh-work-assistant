    function TaskCenter({ t, state, sessions, workspaces, uiWorkspace, busy, runAction, applyAction, onOpenSession, onOpenPendingMemory, setState }) {
      const [items, setItems] = useState(null)
      const [filter, setFilter] = useState('all')
      const [selected, setSelected] = useState(null)
      const [detail, setDetail] = useState(null)
      const [confirming, setConfirming] = useState('')
      const [error, setError] = useState('')
      const [refresh, setRefresh] = useState(0)
      const [experience, setExperience] = useState(null)
      const [experienceBusy, setExperienceBusy] = useState(false)
      const [saved, setSaved] = useState(null)
      const selectedRef = useRef(null)
      const experienceRequest = useRef(0)
      const taskRefs = useRef(new Map())
      const locateTaskRef = useRef(false)
      const supported = typeof state.remoteRuntime?.taskCount === 'number'
      useEffect(() => {
        if (!supported) return
        let stopped = false
        let timer
        const load = async () => {
          try {
            const response = await performAssistantAction('remote-task-list', {})
            if (stopped) return
            setItems(response.outcome)
            const taskCount = response.outcome.filter(task => task.active).length
            setState(prev => !prev || prev.remoteRuntime?.taskCount === taskCount ? prev
              : { ...prev, remoteRuntime: { ...prev.remoteRuntime, taskCount } })
            setError(response.warning || '')
          } catch (err) { if (!stopped) setError(err.message) }
          if (!stopped) timer = setTimeout(load, 2500)
        }
        void load()
        return () => { stopped = true; clearTimeout(timer) }
      }, [refresh, supported])
      const row = items?.find(task => task.id === selected)
      useEffect(() => {
        selectedRef.current = selected
        experienceRequest.current += 1
        setExperience(null)
        setExperienceBusy(false)
        setSaved(null)
        setError('')
      }, [selected])
      useEffect(() => {
        setDetail(null)
        setConfirming('')
        if (!row) return
        let stopped = false
        performAssistantAction('remote-task-detail', { id: row.id }).then(response => {
          if (!stopped) setDetail(response.outcome)
        }).catch(err => { if (!stopped) setError(err.message) })
        return () => { stopped = true }
      }, [row?.id, row?.status, row?.updatedAt])
      useEffect(() => {
        if (!locateTaskRef.current || selected == null) return
        const node = taskRefs.current.get(selected)
        if (node && typeof node.scrollIntoView === 'function') {
          node.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        }
        locateTaskRef.current = false
      }, [selected, detail?.id])
      if (!supported) return h('p', { className: 'wa-meta' }, t('tasks.restart'))
      const groups = ['all', 'active', 'attention', 'completed', 'cancelled']
      const group = task => ['completed', 'cancelled'].includes(task.status) ? task.status
        : task.status === 'waiting' || !task.active ? 'attention' : 'active'
      const matches = key => (items || []).filter(item => key === 'all' || group(item) === key)
      const WAIT_REASONS = ['limit', 'conflict', 'primary', 'cooldown']
      const clampParallelLimit = value => {
        const number = Math.trunc(Number(value))
        if (!Number.isFinite(number)) return 1
        return Math.min(5, Math.max(1, number))
      }
      const parallelLimit = clampParallelLimit(state.remote?.parallelLimit)
      const projectBoard = []
      const boardByAlias = new Map()
      for (const task of items || []) {
        if (!task || !task.active) continue
        const alias = typeof task.projectAlias === 'string' ? task.projectAlias.trim() : ''
        if (!alias) continue
        let entry = boardByAlias.get(alias)
        if (!entry) {
          entry = { alias, tasks: [], running: 0, queued: 0, waiting: 0 }
          boardByAlias.set(alias, entry)
          projectBoard.push(entry)
        }
        entry.tasks.push(task)
        if (['preparing', 'running', 'waiting', 'delivering'].includes(task.status)) entry.running += 1
        if (task.status === 'queued' || WAIT_REASONS.includes(task.waitReason)) entry.queued += 1
        if (task.status === 'waiting') entry.waiting += 1
      }
      const action = async (kind, id) => {
        if (confirming !== kind) { setConfirming(kind); return }
        setConfirming('')
        await runAction('task-action', 'remote-task-' + kind, { id })
        setRefresh(n => n + 1)
      }
      const sendFile = async (id, number) => {
        if (confirming !== 'file-' + number) { setConfirming('file-' + number); return }
        setConfirming('')
        await runAction('task-file', 'remote-task-send', { id, number, confirm: true }, t('tasks.sent'))
      }
      const chooseTask = id => {
        selectedRef.current = id
        setSelected(id)
        setConfirming('')
        setError('')
      }
      const locateTask = id => {
        setFilter('all')
        if (selected === id) {
          const node = taskRefs.current.get(id)
          if (node && typeof node.scrollIntoView === 'function') {
            node.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
          }
          return
        }
        locateTaskRef.current = true
        chooseTask(id)
      }
      const openExperience = async task => {
        if (!detail || detail.id !== task.id || experienceBusy) return
        const id = task.id
        const token = ++experienceRequest.current
        setExperienceBusy(true)
        setError('')
        setSaved(null)
        try {
          const response = await performAssistantAction('task-experience-draft', { id })
          if (token !== experienceRequest.current || selectedRef.current !== id) return
          const outcome = response.outcome || {}
          setExperience({
            id,
            draft: typeof outcome.draft === 'string' ? outcome.draft : '',
            project: outcome.project || null,
            limit: typeof outcome.limit === 'number' ? outcome.limit : 280,
            local: outcome.local !== false,
            alreadySaved: Boolean(outcome.alreadySaved),
            libraryKey: typeof outcome.libraryKey === 'string' ? outcome.libraryKey : '',
          })
        } catch (err) {
          if (token === experienceRequest.current && selectedRef.current === id) setError(err.message)
        } finally {
          if (token === experienceRequest.current) setExperienceBusy(false)
        }
      }
      const cancelExperience = () => {
        experienceRequest.current += 1
        setExperience(null)
        setExperienceBusy(false)
      }
      const confirmExperience = async task => {
        const current = experience
        if (!current || current.id !== task.id || experienceBusy || Boolean(busy) || current.alreadySaved) return
        const content = current.draft.trim()
        if (content.length < 2 || content.length > current.limit) {
          setError(t('tasks.experienceInvalid'))
          return
        }
        const taskId = task.id
        setExperienceBusy(true)
        setError('')
        const result = await applyAction('task-experience', 'task-experience-save',
          { id: taskId, content, confirm: true },
          t('tasks.experienceSaved', { name: current.project?.name || '', id: taskId }))
        if (selectedRef.current === taskId) {
          setExperienceBusy(false)
          if (result.ok) {
            setExperience(null)
            setSaved({
              id: taskId,
              name: current.project?.name || '',
              libraryKey: result.outcome?.libraryKey || current.libraryKey || '',
            })
          }
        }
      }
      const renderDetail = task => {
        if (!detail || detail.id !== task.id) return h('p', { className: 'wa-meta' }, t('tasks.loading'))
        const kind = detail.active ? 'stop' : detail.canRetry ? 'retry' : ''
        const label = detail.active ? t('tasks.stop') : detail.status === 'paused' ? t('tasks.resume')
          : detail.status === 'undelivered' ? t('tasks.resend') : t('tasks.retry')
        const canExperience = detail.status === 'completed' && !detail.input
          && typeof detail.result === 'string' && detail.result.trim().length > 0
        const exp = experience && experience.id === task.id && detail.id === task.id ? experience : null
        const usage = detail.usage
        const inputTokens = usage && Number.isFinite(usage.inputTokens) ? usage.inputTokens : null
        const addedTokens = usage && Number.isFinite(usage.addedTokens) ? usage.addedTokens : null
        const interfaceNames = ['list', 'events', 'create', 'searchStream', 'rename']
        const interfaces = detail.sessionController?.methods
        const projectAlias = detail.projectAlias || task.projectAlias
        const batchId = detail.batchId || task.batchId
        return h('div', { className: 'wa-task-body' },
          h('p', { className: 'wa-meta' }, detail.workspace + ' · ' + t('tasks.attempts', { n: detail.attempts }) +
            (detail.startedAt ? ' · ' + t('tasks.started', { time: formatDateTime(detail.startedAt, t) }) : '') +
            ' · ' + t('tasks.updated', { time: formatDateTime(detail.updatedAt, t) }) +
            (projectAlias ? ' · ' + t('tasks.projectAlias', { alias: projectAlias }) : '') +
            (batchId ? ' · ' + t('tasks.batchId', { id: batchId }) : '')),
          h('section', { className: 'wa-task-usage' },
            h('strong', null, t('tasks.usage')),
            inputTokens !== null
              ? h('p', { className: 'wa-meta' }, t('tasks.usageInput', { n: inputTokens }))
              : h('p', { className: 'wa-meta' }, t('tasks.usagePending')),
            addedTokens !== null
              ? h('p', { className: 'wa-meta' }, t('tasks.usageAdded', { n: addedTokens }))
              : null,
            h('p', { className: 'wa-meta' }, t('tasks.usageHost'))),
          interfaces ? h('details', { className: 'wa-task-interfaces wa-meta' },
            h('summary', null, t('tasks.sessionController')),
            h('p', { className: 'wa-meta' }, t('tasks.interfaceLabel', {
              items: interfaceNames.map(name => name + ' ' + (interfaces[name]
                ? t('tasks.interfacePresent') : t('tasks.interfaceAbsent'))).join(' · '),
            })),
            h('p', { className: 'wa-meta' }, t('tasks.sessionControllerNote'))) : null,
          h('strong', null, detail.input ? t('tasks.received') : t('tasks.prompt')),
          h('pre', null, detail.input ? detail.workspace + '/Feishu-Inbox/' + detail.id + '/' + detail.input.name : detail.text),
          detail.sourceIds?.length ? h('p', { className: 'wa-meta' },
            t('tasks.inputs') + ' · ' + detail.sourceIds.map(id => '#' + id).join(', ')) : null,
          detail.files?.length ? h('section', { className: 'wa-task-files' },
            h('strong', null, t('tasks.outputs')),
            h('div', { className: 'wa-meta' }, detail.workspace + '/Feishu-Outbox/' + detail.id + '/' + detail.outputDir),
            detail.recipient ? h('div', { className: 'wa-meta' }, t('tasks.recipient') + ' · ' + detail.recipient) : null,
            detail.files.map((file, i) => h('div', { className: 'wa-card-head', key: file.name },
              h('span', null, (i + 1) + '. ' + file.name + ' · ' + Math.ceil(file.size / 1024) + ' KB'),
              ActionButton({ small: true, disabled: Boolean(busy) || task.active || !detail.recipient, onClick: () => sendFile(detail.id, i + 1) },
                confirming === 'file-' + (i + 1) ? t('tasks.sendConfirm') : t('tasks.send'))))) : null,
          detail.result ? h('div', null, h('strong', null, t('tasks.result')), h('pre', null, detail.result)) : null,
          canExperience ? h('div', { className: 'wa-experience' },
            h('div', { className: 'wa-form-actions' },
              ActionButton({ small: true, disabled: Boolean(busy) || experienceBusy || Boolean(exp),
                onClick: () => openExperience(task) }, t('tasks.experience'))),
            exp ? h('section', { className: 'wa-card wa-stack' },
              h('strong', null, t('tasks.experienceTitle')),
              h('p', { className: 'wa-meta' }, t('tasks.experienceHint')),
              h('p', { className: 'wa-meta' }, t('tasks.experienceSource', { id: task.id })),
              exp.project ? h('p', { className: 'wa-meta' }, t('tasks.experienceProject', { name: exp.project.name + ' · ' + exp.project.cwd })) : null,
              h('p', { className: 'wa-meta' }, t('tasks.experienceLocal')),
              exp.alreadySaved ? h('p', { className: 'wa-notice wa-notice-error' }, t('tasks.experienceAlready')) : null,
              h('textarea', {
                className: 'wa-textarea', rows: 4, value: exp.draft,
                minLength: 2, maxLength: exp.limit, disabled: experienceBusy || Boolean(busy),
                placeholder: t('tasks.experiencePlaceholder'),
                'aria-label': t('tasks.experienceTitle'),
                onChange: e => setExperience(current => current && current.id === task.id
                  ? { ...current, draft: e.target.value } : current),
              }),
              h('p', { className: 'wa-meta' }, t('tasks.experienceLimit', { n: exp.draft.length })),
              h('div', { className: 'wa-form-actions' },
                ActionButton({ small: true, disabled: experienceBusy || Boolean(busy), onClick: cancelExperience },
                  t('common.cancel')),
                ActionButton({ small: true, variant: 'primary',
                  disabled: experienceBusy || Boolean(busy) || exp.alreadySaved
                    || exp.draft.trim().length < 2 || exp.draft.trim().length > exp.limit,
                  onClick: () => confirmExperience(task) }, t('tasks.experienceConfirm')))) : null,
            saved && saved.id === task.id ? h('div', { className: 'wa-notice' },
              h('span', null, t('tasks.experienceSaved', { name: saved.name, id: saved.id })),
              onOpenPendingMemory ? ActionButton({ small: true, onClick: () => onOpenPendingMemory(saved.libraryKey) },
                t('tasks.experienceGoMemory')) : null) : null) : null,
          detail.total ? h('p', { className: 'wa-meta' }, t('tasks.delivery', detail)) : null,
          detail.error ? h('p', { className: 'wa-notice wa-notice-error' }, detail.error) : null,
          detail.status === 'uncertain' ? h('p', { className: 'wa-unsaved' }, t('tasks.verify')) : null,
          h('div', { className: 'wa-form-actions' },
            detail.sessionId && projectAlias && !detail.active && uiWorkspace?.openSession
              ? ActionButton({ small:true, onClick: async () => {
                try {
                  const snapshot = workspaces.list.getSnapshot()
                  const list = sessions.list.getSnapshot()
                  const expected = { workspaceId:detail.workspaceId, defaultEnvironmentId:detail.environmentId, path:detail.workspace }
                  const check = validateNativeOpenSession(snapshot,list,detail.workspaceId,detail.sessionId,expected)
                  if (!check.ok) return setError(t('native.notVisible'))
                  await uiWorkspace.openSession(detail.sessionId)
                } catch { setError(t('native.navigationUnavailable')) }
              } }, t('native.open')) : null,
            detail.sessionId && !projectAlias
              ? ActionButton({ small: true, onClick: () => onOpenSession(detail.sessionId) }, t('tasks.session')) : null,
            confirming ? ActionButton({ small: true, onClick: () => setConfirming('') }, t('sync.cancel')) : null,
            kind ? ActionButton({ small: true, disabled: Boolean(busy), variant: confirming ? 'primary' : 'secondary',
              onClick: () => action(kind, detail.id) }, confirming === kind ? t('tasks.confirm') + ' · ' + label : label) : null))
      }
      const visible = matches(filter)
      const renderBoard = () => {
        if (!projectBoard.length) return null
        const running = projectBoard.reduce((sum, entry) => sum + entry.running, 0)
        return h('section', { className: 'wa-card wa-task-board', 'aria-label': t('tasks.board.title') },
          h('div', { className: 'wa-card-head' },
            h('h3', { className: 'wa-card-title' }, t('tasks.board.title')),
            h('span', { className: 'wa-badge wa-badge-accent' },
              t('tasks.board.summary', { running, limit: parallelLimit }))),
          h('div', { className: 'wa-task-board-grid' },
            projectBoard.map(entry => h('article', { key: entry.alias, className: 'wa-task-board-project' },
              h('div', { className: 'wa-task-board-head' },
                h('strong', { className: 'wa-task-board-alias' }, entry.alias),
                h('span', { className: 'wa-task-board-stats' },
                  h('span', { className: 'wa-badge wa-badge-accent' },
                    t('tasks.board.running', { running: entry.running, limit: parallelLimit })),
                  h('span', { className: 'wa-badge' }, t('tasks.board.queued', { n: entry.queued })),
                  h('span', { className: 'wa-badge ' + (entry.waiting ? 'wa-badge-warn' : 'wa-badge-muted') },
                    t('tasks.board.waiting', { n: entry.waiting })))),
              h('div', { className: 'wa-task-board-tasks' },
                entry.tasks.map(task => {
                  const reason = WAIT_REASONS.includes(task.waitReason) ? task.waitReason : ''
                  const statusKey = ['queued', 'preparing', 'running', 'waiting', 'delivering'].includes(task.status)
                    ? task.status : ''
                  return h('button', {
                    key: task.id, type: 'button', className: 'wa-task-board-item',
                    'aria-pressed': selected === task.id,
                    title: task.title || undefined,
                    onClick: () => locateTask(task.id),
                  },
                  h('span', { className: 'wa-task-board-id' }, '#' + task.id),
                  h('span', { className: 'wa-task-board-status' },
                    statusKey ? t(`tasks.${statusKey}`) : String(task.status || '')),
                  reason ? h('span', { className: 'wa-badge wa-badge-warn' },
                    t(`tasks.waitReason.${reason}`)) : null)
                }))))))
      }
      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' },
          h('div', null, h('p', null, t('tasks.intro'))),
          ActionButton({ small: true, onClick: () => setRefresh(n => n + 1) }, t('tasks.refresh'))),
        renderBoard(),
        h('div', { className: 'wa-chip-row' }, groups.map(key => h('button', {
          type: 'button', key, className: 'wa-chip', 'aria-pressed': filter === key,
          onClick: () => { setFilter(key); chooseTask(null) },
        }, t(`tasks.${key}`) + ' ' + matches(key).length))),
        error ? h('div', { className: 'wa-notice wa-notice-error', role: 'alert' }, error) : null,
        !visible.length ? h('div', { className: 'wa-card wa-meta' }, !items ? t('tasks.loading')
          : items.length ? t('tasks.noMatch') : t('tasks.none')) : null,
        visible.map(task => h('section', {
          className: 'wa-card wa-task', key: task.id,
          ref: node => { if (node) taskRefs.current.set(task.id, node); else taskRefs.current.delete(task.id) },
        },
          h('button', { type: 'button', className: 'wa-task-head', 'aria-expanded': selected === task.id,
            onClick: () => chooseTask(selected === task.id ? null : task.id) },
            h('span', { className: 'wa-task-copy' }, h('span', { className: 'wa-meta' },
              '#' + task.id + ' · ' + t('tasks.local') + ' · ' + formatDateTime(task.createdAt, t) +
              (task.projectAlias ? ' · ' + t('tasks.projectAlias', { alias: task.projectAlias }) : '') +
              (task.batchId ? ' · ' + t('tasks.batchId', { id: task.batchId }) : '')),
            h('strong', null, task.title)),
            h('span', { className: 'wa-task-status wa-task-' + group(task) }, t(`tasks.${task.status}`)),
            h('span', { 'aria-hidden': true }, selected === task.id ? '−' : '+')),
          selected === task.id ? renderDetail(task) : null)))
    }
