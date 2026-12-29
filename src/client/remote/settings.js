    function RemoteTab({ t, state, busy, runAction, workspaces, onOpenSession }) {
      const remote = state.remote || { enabled: false, workspace: '', bindings: [], projects: [], parallelLimit: 1 }
      const runtime = state.remoteRuntime || { phase: 'disabled', pending: [], bindings: [] }
      const snapshot = useObservable(workspaces?.list)
      const available = (snapshot?.items || []).filter(w => w?.workspaceId && w.defaultEnvironmentId && w.path?.startsWith('/') && w.path !== '/')
      const bindings = Array.isArray(remote.bindings) ? remote.bindings : []
      const projects = Array.isArray(remote.projects) ? remote.projects : []
      const clampParallelLimit = value => {
        const number = Math.trunc(Number(value))
        if (!Number.isFinite(number)) return 1
        return Math.min(5, Math.max(1, number))
      }
      const [workspaceDraft, setWorkspaceDraft] = useState(remote.workspace || '')
      const [linkedId, setLinkedId] = useState(remote.workspaceId || '')
      const [confirmed, setConfirmed] = useState(null)
      const [projectWorkspaceId, setProjectWorkspaceId] = useState('')
      const [projectBindingId, setProjectBindingId] = useState('')
      const [projectAlias, setProjectAlias] = useState('')
      const [projectHistory, setProjectHistory] = useState(false)
      const [projectResume, setProjectResume] = useState(false)
      const [parallelDraft, setParallelDraft] = useState(String(clampParallelLimit(remote.parallelLimit)))
      const [projectError, setProjectError] = useState('')
      const handoffSummaryId = useId()
      const handoff = remote.handoff && typeof remote.handoff === 'object' ? remote.handoff : null
      const handoffSummary = typeof handoff?.summary === 'string' ? handoff.summary : ''
      const handoffPreviousId = handoff?.previousId != null ? String(handoff.previousId) : ''
      const hasHandoff = Boolean(handoffSummary.trim() || handoffPreviousId)
      const sessionId = remote.sessionId || ''
      const [handoffDraft, setHandoffDraft] = useState(null)
      const [handoffPreviewing, setHandoffPreviewing] = useState(false)
      const [handoffSubmitting, setHandoffSubmitting] = useState('')
      const [handoffError, setHandoffError] = useState('')
      const [historyPage,setHistoryPage] = useState(null)
      const historyRequest = useRef(0)
      const history = historyPage?.sessionId===sessionId ? historyPage : null
      async function readSegment(index,beforeSeq) {
        const request = ++historyRequest.current
        try {
          const {outcome} = await performAssistantAction('remote-context-history',{sessionId,index,beforeSeq})
          if (request===historyRequest.current) setHistoryPage({sessionId,index,...outcome,
            entries:[...outcome.entries,...(beforeSeq==null?[]:history.entries)]})
        } catch (err) { setHandoffError(err.message) }
      }
      const handoffSeqRef = useRef(0)
      const handoffPreviewRef = useRef(false)
      const handoffSubmitRef = useRef(false)
      const sessionIdRef = useRef(sessionId)
      sessionIdRef.current = sessionId
      const activeHandoffDraft = handoffDraft && String(handoffDraft.sessionId) === String(sessionId)
        ? handoffDraft : null
      const linked = available.find(w => w.workspaceId === linkedId)
      const target = linked && JSON.stringify([linked.workspaceId, linked.defaultEnvironmentId, linked.path])
      const isBusy = busy !== ''
      const canSave = linkedId ? Boolean(target && confirmed === target)
        : Boolean(workspaceDraft.trim() && (remote.workspaceId || workspaceDraft.trim() !== remote.workspace?.trim()))
      const selectedProjectWorkspace = available.find(w => String(w.workspaceId) === projectWorkspaceId)
      const selectedProjectBinding = bindings.find(binding => binding && String(binding.id) === projectBindingId)
      const bindingAccount = id => {
        const binding = bindings.find(item => item && String(item.id) === String(id))
        return binding ? (binding.displayName || binding.userId || String(id)) : String(id == null ? '' : id)
      }

      useEffect(() => {
        setWorkspaceDraft(remote.workspace || '')
        setLinkedId(remote.workspaceId || '')
        setConfirmed(null)
      }, [remote.workspace, remote.workspaceId])

      useEffect(() => {
        setParallelDraft(String(clampParallelLimit(remote.parallelLimit)))
      }, [remote.parallelLimit])

      useEffect(() => {
        handoffSeqRef.current += 1
        handoffPreviewRef.current = false
        handoffSubmitRef.current = false
        setHandoffDraft(null)
        setHandoffPreviewing(false)
        setHandoffSubmitting('')
        setHandoffError('')
      }, [sessionId])

      const phase = runtime.phase || (remote.enabled ? 'connecting' : 'disabled')
      const phaseLabel = phase === 'online' ? t('remote.status.online')
        : phase === 'connecting' ? t('remote.status.connecting')
          : phase === 'error' ? t('remote.status.error')
            : t('remote.status.disabled')

      const toggleEnabled = () => {
        void runAction('remote-enabled', 'remote-set-enabled', { enabled: !remote.enabled },
          remote.enabled ? t('remote.disabledNotice') : t('remote.enabledNotice'))
      }
      const saveWorkspace = (event) => {
        event.preventDefault()
        if (isBusy || !canSave) return
        const payload = linked ? { workspace: linked.path, workspaceId: linked.workspaceId, environmentId: linked.defaultEnvironmentId }
          : { workspace: workspaceDraft }
        setConfirmed(null)
        void runAction('remote-workspace', 'remote-set-workspace', payload, t('remote.workspace.saved'))
      }
      const generateCode = () => {
        if (isBusy) return
        void runAction('remote-code', 'remote-generate-bind-code', {}, t('remote.binding.generated'))
      }
      const cancelCode = () => {
        if (isBusy) return
        void runAction('remote-code-cancel', 'remote-cancel-bind-code', {}, null)
      }
      const confirmBinding = () => {
        if (isBusy) return
        void runAction('remote-bind-confirm', 'remote-confirm-binding', {}, t('remote.binding.confirmed'))
      }
      const rejectBinding = () => {
        if (isBusy) return
        void runAction('remote-bind-reject', 'remote-reject-binding', {}, t('remote.binding.rejected'))
      }
      const unlink = (binding) => {
        if (isBusy || !window.confirm(t('remote.confirmUnlink'))) return
        void runAction(`remote-unbind-${binding.id}`, 'remote-remove-binding', { id: binding.id }, t('remote.binding.unlinked'))
      }
      const addProject = async () => {
        if (isBusy) return
        setProjectError('')
        if (!selectedProjectWorkspace) { setProjectError(t('remote.projects.missingWorkspace')); return }
        if (!selectedProjectBinding) { setProjectError(t('remote.projects.missingBinding')); return }
        if (!/^[\u4e00-\u9fffA-Za-z0-9_-]{1,24}$/.test(projectAlias)) {
          setProjectError(t('remote.projects.invalidAlias')); return
        }
        if (projects.some(project => project?.bindingId === selectedProjectBinding.id && project.alias.toLowerCase() === projectAlias.toLowerCase())) {
          setProjectError(t('remote.projects.duplicate')); return
        }
        if (projectResume && !projectHistory) {
          setProjectError(t('remote.projects.resumeRequiresHistory')); return
        }
        const nextProjects = [...projects, {
          alias: projectAlias,
          workspaceId: selectedProjectWorkspace.workspaceId,
          environmentId: selectedProjectWorkspace.defaultEnvironmentId,
          workspace: selectedProjectWorkspace.path,
          bindingId: selectedProjectBinding.id,
          history: projectHistory,
          resume: projectHistory && projectResume,
        }]
        const parallelLimit = clampParallelLimit(parallelDraft)
        const ok = await runAction('remote-projects', 'remote-set-projects',
          { projects: nextProjects, parallelLimit }, t('remote.projects.saved'))
        if (ok) {
          setProjectAlias('')
          setProjectHistory(false)
          setProjectResume(false)
          setProjectError('')
        }
      }
      const removeProject = async index => {
        if (isBusy) return
        setProjectError('')
        const nextProjects = projects.filter((_, current) => current !== index)
        const parallelLimit = clampParallelLimit(parallelDraft)
        await runAction('remote-projects', 'remote-set-projects',
          { projects: nextProjects, parallelLimit }, t('remote.projects.saved'))
      }
      const saveParallelLimit = async () => {
        if (isBusy) return
        setProjectError('')
        const parallelLimit = clampParallelLimit(parallelDraft)
        setParallelDraft(String(parallelLimit))
        await runAction('remote-projects', 'remote-set-projects',
          { projects, parallelLimit }, t('remote.projects.saved'))
      }
      const previewHandoff = async () => {
        if (!sessionId || isBusy || handoffPreviewRef.current || handoffSubmitRef.current) return
        const requestedSession = sessionId
        const seq = ++handoffSeqRef.current
        handoffPreviewRef.current = true
        setHandoffPreviewing(true)
        setHandoffError('')
        try {
          const response = await performAssistantAction('remote-context-preview', { sessionId: requestedSession })
          if (seq !== handoffSeqRef.current || String(sessionIdRef.current) !== String(requestedSession)) return
          const outcome = response && response.outcome
          if (!outcome || String(outcome.sessionId) !== String(requestedSession)) {
            setHandoffError(t('remote.handoff.stale'))
            return
          }
          setHandoffDraft({
            sessionId: requestedSession,
            cursor: outcome.cursor,
            summary: typeof outcome.summary === 'string' ? outcome.summary : '',
            turns: outcome.turns,
            partial: Boolean(outcome.partial),
          })
        } catch (error) {
          if (seq !== handoffSeqRef.current || String(sessionIdRef.current) !== String(requestedSession)) return
          setHandoffError(error && error.code === 'network'
            ? t('error.network') : (error && error.message) || t('loadError'))
        } finally {
          if (seq === handoffSeqRef.current && String(sessionIdRef.current) === String(requestedSession)) {
            handoffPreviewRef.current = false
            setHandoffPreviewing(false)
          }
        }
      }
      const rotateHandoff = async () => {
        const draft = activeHandoffDraft
        if (!sessionId || !draft || isBusy || handoffSubmitRef.current) return
        const requestedSession = sessionId
        const seq = ++handoffSeqRef.current
        handoffPreviewRef.current = false
        handoffSubmitRef.current = true
        setHandoffPreviewing(false)
        setHandoffSubmitting('rotate')
        setHandoffError('')
        try {
          const ok = await runAction('remote-rotate', 'remote-context-rotate', {
            sessionId: requestedSession, cursor: draft.cursor, summary: draft.summary,
          }, t('remote.handoff.rotated'))
          if (seq !== handoffSeqRef.current || String(sessionIdRef.current) !== String(requestedSession)) return
          if (ok) setHandoffDraft(null)
        } finally {
          if (seq === handoffSeqRef.current && String(sessionIdRef.current) === String(requestedSession)) {
            handoffSubmitRef.current = false
            setHandoffSubmitting('')
          }
        }
      }
      const clearHandoff = async () => {
        if (!sessionId || isBusy || handoffSubmitRef.current) return
        const requestedSession = sessionId
        const seq = ++handoffSeqRef.current
        handoffPreviewRef.current = false
        handoffSubmitRef.current = true
        setHandoffPreviewing(false)
        setHandoffSubmitting('clear')
        setHandoffError('')
        try {
          const ok = await runAction('remote-clear', 'remote-context-clear', {
            sessionId: requestedSession,
          }, t('remote.handoff.cleared'))
          if (seq !== handoffSeqRef.current || String(sessionIdRef.current) !== String(requestedSession)) return
          if (ok) setHandoffDraft(null)
        } finally {
          if (seq === handoffSeqRef.current && String(sessionIdRef.current) === String(requestedSession)) {
            handoffSubmitRef.current = false
            setHandoffSubmitting('')
          }
        }
      }
      const bindingsList = (remote.bindings || []).length === 0
        ? h('p', { className: 'wa-muted' }, t('remote.binding.empty'))
        : h('ul', { className: 'wa-reminder-list' }, remote.bindings.map(binding => h('li', {
          key: binding.id, className: 'wa-reminder-row',
        },
        h('div', { className: 'wa-reminder-main' },
          h('span', { className: 'wa-reminder-title' },
            t('remote.binding.account', { account: binding.displayName || binding.userId }))),
        ActionButton({
          small: true, variant: 'ghost', disabled: isBusy,
          onClick: () => unlink(binding),
        }, t('remote.binding.unlink')))))

      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' },
          h('div', null,
            h('h2', null, t('remote.heading')),
            h('p', null, t('remote.intro')))),
        h('section', { className: 'wa-card' },
          h('div', { className: 'wa-card-head' },
            h('h3', { className: 'wa-card-title' }, t('remote.status.title')),
            h('span', { className: phase === 'error' ? 'wa-unsaved' : 'wa-meta' }, phaseLabel)),
          runtime.channelError ? h('p', { className: 'wa-notice wa-notice-error', role: 'alert' },
            t('remote.channelError', { message: runtime.channelError })) : null,
          h('p', { className: 'wa-meta' }, t('remote.cliHint')),
          h('div', { className: 'wa-form-actions' },
            ActionButton({
              variant: phase === 'online' ? 'secondary' : 'primary',
              disabled: isBusy,
              onClick: toggleEnabled,
            }, remote.enabled ? t('remote.disable') : t('remote.enable')))),

        h('section', { className: 'wa-card' },
          h('h3', { className: 'wa-card-title' }, t('remote.binding.title')),
          h('p', { className: 'wa-meta' }, t('remote.binding.intro')),
          runtime.bindCode ? h('div', { className: 'wa-remote-code-box' },
            h('div', { className: 'wa-eyebrow' }, t('remote.binding.codeLabel')),
            h('div', { className: 'wa-remote-code' }, runtime.bindCode.code),
            h('p', { className: 'wa-meta' }, t('remote.binding.expires', {
              time: formatDateTime(runtime.bindCode.expiresAt, t),
            })),
            h('div', { className: 'wa-form-actions' },
              ActionButton({ small: true, disabled: isBusy, onClick: generateCode }, t('remote.binding.regenerate')),
              ActionButton({ small: true, variant: 'ghost', disabled: isBusy, onClick: cancelCode }, t('remote.binding.cancel'))))
            : h('div', { className: 'wa-form-actions' },
              ActionButton({ variant: 'primary', disabled: isBusy, onClick: generateCode }, t('remote.binding.generate'))),
          runtime.pendingBinding ? h('div', { className: 'wa-remote-binding-request', role: 'group' },
            h('h4', null, t('remote.binding.waitingLocal')),
            h('p', { className: 'wa-meta' },
              t('remote.binding.waitingLocalHint', { userId: runtime.pendingBinding.userId })),
            h('div', { className: 'wa-form-actions' },
              ActionButton({ small: true, disabled: isBusy, onClick: rejectBinding }, t('remote.binding.reject')),
              ActionButton({ small: true, variant: 'primary', disabled: isBusy, onClick: confirmBinding }, t('remote.binding.confirm')))) : null,
          bindingsList),

        h('form', { className: 'wa-card', onSubmit: saveWorkspace },
          h('h3', { className: 'wa-card-title' }, t('remote.workspace.title')),
          h('p', { className: 'wa-meta' }, t('remote.workspace.hint')),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-native-remote' }, t('remote.native.label')),
            h('select', { id: 'wa-native-remote', className: 'wa-select', value: linkedId, disabled: isBusy,
              onChange: event => { setLinkedId(event.target.value); setConfirmed(null) } },
              h('option', { value: '' }, t('remote.native.manual')),
              linkedId && !linked ? h('option', { value: linkedId }, t('remote.native.missing')) : null,
              available.map(w => h('option', { value: w.workspaceId, key: w.workspaceId },
                w.title ? w.title + ' · ' + w.path : w.path)))),
          remote.pendingSession ? h('p', { className: 'wa-unsaved' }, t('remote.native.check')) : null,
          linkedId ? h(React.Fragment, null,
            h('p', { className: 'wa-meta' }, linked ? t('remote.native.hint') : t('remote.native.missing')),
            linked ? h('label', null, h('input', { type: 'checkbox', checked: confirmed === target, disabled: isBusy,
              onChange: event => setConfirmed(event.target.checked ? target : null) }), ' ', t('remote.native.confirm')) : null)
            :
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-remote-workspace' }, t('remote.workspace.title')),
            h('input', {
              id: 'wa-remote-workspace', className: 'wa-input', type: 'text',
              value: workspaceDraft, disabled: isBusy,
              onChange: event => setWorkspaceDraft(event.target.value),
            })),
          h('div', { className: 'wa-form-actions' },
            ActionButton({ variant: 'primary', type: 'submit', disabled: isBusy || !canSave },
              linkedId ? t('remote.native.save') : t('remote.workspace.save')))),

        h('section', { className: 'wa-card wa-stack' },
          h('h3', { className: 'wa-card-title' }, t('remote.projects.title')),
          h('p', { className: 'wa-meta' }, t('remote.projects.hint')),
          projects.length === 0
            ? h('p', { className: 'wa-muted' }, t('remote.projects.empty'))
            : h('ul', { className: 'wa-reminder-list' }, projects.map((project, index) => h('li', {
              key: (project.alias || 'project') + '-' + index, className: 'wa-reminder-row',
            },
            h('div', { className: 'wa-reminder-main' },
              h('span', { className: 'wa-reminder-title' }, project.alias),
              h('span', { className: 'wa-meta' }, (project.workspace || '') + ' · ' +
                t('remote.projects.boundUser', { user: bindingAccount(project.bindingId) })),
              h('span', { className: 'wa-meta' },
                (project.history ? t('remote.projects.flagHistory') : t('remote.projects.flagHistoryOff')) + ' · ' +
                (project.resume ? t('remote.projects.flagResume') : t('remote.projects.flagResumeOff')))),
            ActionButton({
              small: true, disabled: isBusy,
              onClick: () => {
                const paused = !remote.desktopProjects?.includes(project.workspaceId)
                void runAction('remote-hold','remote-project-desktop',{workspaceId:project.workspaceId, paused},
                  t(paused ? 'remote.projects.paused' : 'remote.projects.resumed'))
              },
            }, t(remote.desktopProjects?.includes(project.workspaceId) ? 'remote.projects.resumeRemote' : 'remote.projects.hold')),
            ActionButton({
              small: true, variant: 'ghost', disabled: isBusy,
              'aria-label': `${t('remote.projects.remove')}: ${project.alias || index + 1}`,
              onClick: () => { void removeProject(index) },
            }, t('remote.projects.remove'))))),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-project-workspace' }, t('remote.projects.workspace')),
            h('select', {
              id: 'wa-project-workspace', className: 'wa-select', value: projectWorkspaceId, disabled: isBusy,
              onChange: event => { setProjectWorkspaceId(event.target.value); setProjectError('') },
            },
            h('option', { value: '' }, t('remote.projects.workspacePlaceholder')),
            available.map(w => h('option', { key: String(w.workspaceId), value: String(w.workspaceId) },
              w.title ? w.title + ' · ' + w.path : w.path)))),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-project-binding' }, t('remote.projects.binding')),
            h('select', {
              id: 'wa-project-binding', className: 'wa-select', value: projectBindingId, disabled: isBusy,
              onChange: event => { setProjectBindingId(event.target.value); setProjectError('') },
            },
            h('option', { value: '' }, t('remote.projects.bindingPlaceholder')),
            bindings.map(binding => h('option', { key: String(binding.id), value: String(binding.id) },
              binding.displayName || binding.userId || String(binding.id))))),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-project-alias' }, t('remote.projects.alias')),
            h('input', {
              id: 'wa-project-alias', className: 'wa-input', type: 'text', value: projectAlias,
              maxLength: 24, disabled: isBusy, placeholder: t('remote.projects.aliasPlaceholder'),
              onChange: event => { setProjectAlias(event.target.value); setProjectError('') },
            })),
          h('label', null,
            h('input', {
              type: 'checkbox', checked: projectHistory, disabled: isBusy,
              onChange: event => {
                const checked = event.target.checked
                setProjectHistory(checked)
                if (!checked) setProjectResume(false)
                setProjectError('')
              },
            }), ' ', t('remote.projects.history')),
          h('label', null,
            h('input', {
              type: 'checkbox', checked: projectHistory && projectResume, disabled: isBusy || !projectHistory,
              onChange: event => {
                if (event.target.checked && !projectHistory) return
                setProjectResume(event.target.checked)
                setProjectError('')
              },
            }), ' ', t('remote.projects.resume')),
          h('p', { className: 'wa-notice wa-notice-warn', role: 'note' }, t('remote.projects.historyWarning')),
          !available.length ? h('p', { className: 'wa-meta' }, t('remote.projects.noWorkspace')) : null,
          !bindings.length ? h('p', { className: 'wa-meta' }, t('remote.projects.noBinding')) : null,
          projectError ? h('p', { className: 'wa-inline-error', role: 'alert' }, projectError) : null,
          h('div', { className: 'wa-form-actions' },
            ActionButton({ variant: 'primary', disabled: isBusy, onClick: () => { void addProject() } },
              t('remote.projects.add'))),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-project-parallel' }, t('remote.projects.parallel')),
            h('div', { className: 'wa-row' },
              h('input', {
                id: 'wa-project-parallel', className: 'wa-input', type: 'number', min: 1, max: 5, step: 1,
                value: parallelDraft, disabled: isBusy, style: { width: '96px' },
                onChange: event => { setParallelDraft(event.target.value); setProjectError('') },
              }),
              ActionButton({ small: true, disabled: isBusy, onClick: () => { void saveParallelLimit() } },
                t('remote.projects.saveParallel')))),
          h('h4', { className: 'wa-card-title' }, t('remote.projects.commandsTitle')),
          h('p', { className: 'wa-meta' }, t('remote.projects.commandsIntro')),
          h('pre', { className: 'wa-remote-commands' }, t('remote.projects.commands'))),

        h('section', { className: 'wa-card' },
          h('h3', { className: 'wa-card-title' }, t('remote.session.title')),
          h('p', { className: 'wa-meta' }, t('remote.session.intro')),
          remote.sessionId
            ? h('div', { className: 'wa-form-actions' },
              ActionButton({ small: true, onClick: () => onOpenSession && onOpenSession() }, t('remote.session.open')))
            : h('p', { className: 'wa-muted' }, t('remote.session.none'))),

        h('section', { className: 'wa-card wa-stack' },
          h('h3', { className: 'wa-card-title' }, t('remote.handoff.title')),
          h('p', { className: 'wa-meta' }, t('remote.handoff.intro')),
          h('p', { className: 'wa-meta' }, t('remote.handoff.previewNote')),
          h('p', { className: 'wa-meta' }, t('remote.handoff.confirmNote')),
          sessionId && h('label',null,h('input',{type:'checkbox',checked:!!remote.autoContext,disabled:isBusy,
            onChange:e=>runAction('remote-auto','remote-context-auto',{sessionId,enabled:e.target.checked},t('remote.autoSaved'))}),t('remote.autoContext')),
          sessionId && h('label',null,h('input',{type:'checkbox',checked:!!remote.recall,disabled:isBusy,
            onChange:e=>runAction('recall','remote-context-recall-setting',{sessionId,enabled:e.target.checked},t('remote.autoSaved'))}),t('remote.recall')),
          remote.segments?.length>0 && ActionButton({small:true,disabled:isBusy,onClick:()=>{
            if (window.confirm(t('remote.forgetConfirm'))) void runAction('forget','remote-context-forget',{sessionId},t('remote.autoSaved'))
          }},t('remote.forget')),
          remote.segments?.length>0 && h('select',{className:'wa-input',value:history?.index??'',
            onChange:e=>{if(e.target.value===''){historyRequest.current++;setHistoryPage(null)}else void readSegment(Number(e.target.value))}},
            h('option',{value:''},t('remote.history')),remote.segments.map((id,i)=>h('option',{key:id,value:i},t('remote.history')+' #'+(remote.segments.length-i)))),
          history && h('div',{style:{maxHeight:360,overflow:'auto',whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},
            history.beforeSeq!=null && ActionButton({small:true,onClick:()=>readSegment(history.index,history.beforeSeq)},t('remote.earlier')),
            history.entries.map((e,i)=>h('p',{key:i},(e.role==='user'?'👤 ':'✦ ')+e.text))),
          !sessionId
            ? h('p', { className: 'wa-muted' }, t('remote.handoff.noSession'))
            : h(React.Fragment, null,
              hasHandoff
                ? h('div', { className: 'wa-stack' },
                  h('span', { className: 'wa-meta' }, t('remote.handoff.current')),
                  handoffSummary
                    ? h('p', {
                      className: 'wa-meta',
                      style: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
                    }, handoffSummary)
                    : h('p', { className: 'wa-muted' }, t('remote.handoff.noSummary')),
                  handoffPreviousId
                    ? h('span', { className: 'wa-meta' },
                      t('remote.handoff.previous', { session: handoffPreviousId }))
                    : null)
                : h('p', { className: 'wa-muted' }, t('remote.handoff.none')),
              h('div', { className: 'wa-form-actions' },
                ActionButton({
                  small: true,
                  disabled: isBusy || handoffPreviewing || handoffSubmitting !== '',
                  onClick: () => { void previewHandoff() },
                }, handoffPreviewing ? t('remote.handoff.previewing') : t('remote.handoff.preview')),
                ActionButton({
                  small: true, variant: 'ghost',
                  disabled: isBusy || handoffSubmitting !== '',
                  onClick: () => { void clearHandoff() },
                }, handoffSubmitting === 'clear' ? t('remote.handoff.clearing') : t('remote.handoff.clear'))),
              handoffError
                ? h('p', { className: 'wa-inline-error', role: 'alert' }, handoffError)
                : null,
              activeHandoffDraft
                ? h('div', { className: 'wa-stack' },
                  activeHandoffDraft.partial
                    ? h('p', { className: 'wa-notice wa-notice-warn', role: 'note' }, t('remote.handoff.partial'))
                    : null,
                  typeof activeHandoffDraft.turns === 'number'
                    ? h('p', { className: 'wa-meta' }, t('remote.handoff.turns', { turns: activeHandoffDraft.turns }))
                    : null,
                  h('div', { className: 'wa-field' },
                    h('label', { htmlFor: handoffSummaryId }, t('remote.handoff.summaryLabel')),
                    h('textarea', {
                      id: handoffSummaryId, maxLength:1200, className: 'wa-textarea', rows: 6,
                      value: activeHandoffDraft.summary,
                      disabled: isBusy || handoffSubmitting !== '',
                      placeholder: t('remote.handoff.summaryPlaceholder'),
                      onChange: event => {
                        const value = event.target.value
                        setHandoffDraft(previous => previous && String(previous.sessionId) === String(sessionId)
                          ? { ...previous, summary: value } : previous)
                        setHandoffError('')
                      },
                    })),
                  h('div', { className: 'wa-form-actions' },
                    ActionButton({
                      small: true,
                      disabled: isBusy || handoffSubmitting !== '',
                      onClick: () => { setHandoffDraft(null); setHandoffError('') },
                    }, t('remote.handoff.cancel')),
                    ActionButton({
                      variant: 'primary',
                      disabled: isBusy || handoffSubmitting !== '',
                      onClick: () => { void rotateHandoff() },
                    }, handoffSubmitting === 'rotate' ? t('remote.handoff.rotating') : t('remote.handoff.rotate'))))
                : null)),

        h('section', { className: 'wa-card' },
          h('h3', { className: 'wa-card-title' }, t('remote.commands.title')),
          h('p', { className: 'wa-meta' }, t('remote.commands.text')),
          h('p', { className: 'wa-meta' }, t('remote.attachments')),
          h('p', { className: 'wa-meta' }, t('remote.pending.note'))))
    }
