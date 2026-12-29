    function ChatView(props) {
      const {
        t, state, sessions, workspaces, uiSession, remote, activeId, setActiveId, draft, setDraft,
        applyAction, notice, setNotice, onOpenSettings, onOpenPendingMemory,
      } = props
      const [sending, setSending] = useState(false)
      const [retrying, setRetrying] = useState(false)
      const [answeringPending, setAnsweringPending] = useState(false)
      const [pendingOpenFile, setPendingOpenFile] = useState(null)
      const [openingFile, setOpeningFile] = useState(false)
      const [filePreview, setFilePreview] = useState(null)
      const [optimistic, setOptimistic] = useState(null)
      const [historyOpen, setHistoryOpen] = useState(false)
      const sendingRef = useRef(false)
      const scrollRef = useRef(null)
      const inputRef = useRef(null)
      const lastScrollHeight = useRef(0)
      const firstItemIdRef = useRef(null)
      const lastActiveIdRef = useRef(null)
      const shouldStickToBottom = useRef(true)
      const answeringPendingRef = useRef(false)

      const conversations = useMemo(
        () => state.conversations.slice().sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt)),
        [state.conversations],
      )
      const [chosenProject, chooseProject] = useState(null)
      const [newScene, changeScene] = useState('自动')
      const [inspector, showInspector] = useState(null)
      useEffect(()=>{ showInspector(null) },[activeId, sending])
      const activeConversation = activeId ? conversations.find(item => item.id === activeId) : null
      const retained = useRetainedChatSession(sessions, activeId)
      const sessionList = useObservable(sessions.list)
      const pendingInteractions = useObservable(
        uiSession && uiSession.pendingInteractions ? uiSession.pendingInteractions : undefined,
      )
      const entries = retained.eventWindow ? retained.eventWindow.entries : []
      const sessionSnapshot = retained.sessionSnapshot
      const items = useMemo(() => buildChatItems(entries), [entries])
      const segmentIds=activeId && state.remote?.sessionId===activeId ? state.remote.segments || [] : []
      const [archive,setArchive]=useState(null)
      const archiveLock=useRef(null)
      const currentArchive=archive?.sessionId===activeId && segmentIds.length ? archive : null
      const older=currentArchive?.rows
      const timeline = useMemo(() => [...(older||[]),...groupChatTimeline(items)], [items,older])
      const pageIndex=currentArchive?.index??0
      const hasArchive=pageIndex<segmentIds.length && !sessionSnapshot?.hasMore
      useEffect(()=>{ archiveLock.current=null; setArchive(null) },[activeId])
      const fetchEarlier=async (skip=false)=>{
        if (!hasArchive || archiveLock.current || !sessionSnapshot) return
        const token={}
        archiveLock.current=token
        const page={sessionId:activeId,index:pageIndex,rows:older||[],beforeSeq:currentArchive?.beforeSeq}
        setArchive({...page,busy:true})
        try {
          const result=skip?{entries:[],beforeSeq:null}:(await performAssistantAction('remote-context-history',{
            sessionId:activeId,index:pageIndex,beforeSeq:page.beforeSeq})).outcome
          if (archiveLock.current!==token) return
          const prefix='history-'+segmentIds[pageIndex]+'-'
          const rows=result.entries.map(e=>({...e,kind:e.role,id:prefix+e.seq,segment:segmentIds.length-pageIndex}))
          if (skip || !rows.length && !page.rows.some(row=>row.id.startsWith(prefix)))
            rows.push({kind:'gap',id:prefix+'gap',segment:segmentIds.length-pageIndex})
          const unique=new Map([...rows,...page.rows].map(row=>[row.id,row]))
          setArchive({...page,rows:[...unique.values()],index:pageIndex+(result.beforeSeq==null?1:0),beforeSeq:result.beforeSeq??undefined})
        } catch {
          if (archiveLock.current===token) setArchive({...page,error:true})
        } finally { if (archiveLock.current===token) archiveLock.current=null }
      }
      const live = useMemo(() => liveFromEntries(entries, items), [entries, items])
      const userCount = useMemo(() => items.filter(item => item.kind === 'user').length, [items])
      const running = Boolean(sessionSnapshot && sessionSnapshot.running) || sending || retrying
      const openFailed = Boolean(sessionSnapshot) && (sessionSnapshot.openState === 'error' || sessionSnapshot.removed === true)
      const unavailable = Boolean(activeId) && (retained.status === 'error' || openFailed)
      const loadingSession = Boolean(activeId) && (retained.status === 'loading' || retained.status === 'idle')
      const unavailableDetail = sessionSnapshot && sessionSnapshot.removed
        ? ''
        : ((sessionSnapshot && sessionSnapshot.openError
          && (sessionSnapshot.openError.message || sessionSnapshot.openError.code))
          || retained.error || '')
      const pendingCount = state.summary && state.summary.pendingMemories ? state.summary.pendingMemories : 0
      const canSend = draft.trim().length > 0 && !sending && !retrying && !unavailable && !loadingSession
      const pendingInteraction = activeId && pendingInteractions && typeof pendingInteractions.get === 'function'
        ? pendingInteractions.get(activeId) : undefined
      const pendingApproval = pendingInteraction && pendingInteraction.kind === 'approval'
        ? pendingInteraction : null
      const pendingQuestion = pendingInteraction
        && (pendingInteraction.kind === 'question' || pendingInteraction.kind === 'plan-review')
        && Array.isArray(pendingInteraction.questions) ? pendingInteraction : null
      const pendingUnknown = pendingInteraction && !pendingApproval && !pendingQuestion ? pendingInteraction : null
      const approvalReason = pendingApproval ? pendingApprovalReason(pendingApproval, t('date.locale')) : ''
      const approvalDetail = pendingApproval ? pendingApprovalDetail(entries, pendingApproval.callId) : ''
      const lastRunningTool = useMemo(() => {
        for (let index = items.length - 1; index >= 0; index -= 1) {
          if (items[index].kind === 'tool' && items[index].status === 'running') return items[index]
        }
        return null
      }, [items])
      const typingLabel = pendingApproval ? t('chat.waitingApproval')
        : pendingQuestion ? t('chat.waitingQuestion')
          : pendingUnknown ? t('chat.waitingApproval')
            : lastRunningTool ? t('chat.runningTool', { name: lastRunningTool.name }) : t('chat.thinking')
      const traceWaitingName = pendingInteraction
        ? (lastRunningTool ? lastRunningTool.name
          : (pendingApproval && pendingApproval.toolName ? pendingApproval.toolName : null))
        : null

      useEffect(() => {
        if (optimistic && userCount > optimistic.userCount) setOptimistic(null)
      }, [optimistic, userCount])

      useEffect(() => {
        const element = scrollRef.current
        if (!element) return
        const firstId = older?.[0]?.id ?? items[0]?.id ?? null
        if (lastActiveIdRef.current !== activeId) {
          lastActiveIdRef.current = activeId
          firstItemIdRef.current = firstId
          lastScrollHeight.current = 0
          shouldStickToBottom.current = true
          element.scrollTop = element.scrollHeight
          lastScrollHeight.current = element.scrollHeight
          return
        }
        const previousFirst = firstItemIdRef.current
        const prepended = previousFirst !== null && firstId !== previousFirst
          && (items.some(item => item.id === previousFirst) || older?.some(item=>item.id===previousFirst))
        if (prepended) {
          const delta = element.scrollHeight - lastScrollHeight.current
          if (delta > 0) element.scrollTop += delta
        } else if (shouldStickToBottom.current) {
          element.scrollTop = element.scrollHeight
        }
        firstItemIdRef.current = firstId
        lastScrollHeight.current = element.scrollHeight
      }, [items, older, live.text, live.reasoning, optimistic, sending, retrying, running, activeId])

      useEffect(() => {
        const element = inputRef.current
        if (!element) return
        element.style.height = 'auto'
        element.style.height = `${Math.min(Math.max(element.scrollHeight, 24), 160)}px`
      }, [draft])

      const resetComposer = () => {
        setOptimistic(null)
        setDraft('')
        setNotice(null)
        setHistoryOpen(false)
      }
      const startNewConversation = () => {
        if (sendingRef.current) return
        setActiveId(null)
        chooseProject(null)
        resetComposer()
        if (inputRef.current) inputRef.current.focus()
      }
      const selectConversation = (id) => {
        if (sendingRef.current || id === activeId) {
          setHistoryOpen(false)
          return
        }
        setActiveId(id)
        resetComposer()
      }
      const removeConversation = async (conversation) => {
        if (sendingRef.current) return
        if (!window.confirm(t('chat.removeConfirm'))) return
        const result = await applyAction('conversation-remove', 'remove-conversation', { id: conversation.id }, null)
        if (result.ok) {
          if (conversation.id === activeId) {
            setActiveId(null)
            resetComposer()
          }
        }
      }
      const useSuggestion = (text) => {
        setDraft(text)
        setNotice(null)
        if (inputRef.current) inputRef.current.focus()
      }
      const handleScroll = (event) => {
        const element = event.currentTarget
        shouldStickToBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 80
        if (element.scrollTop<40 && !shouldStickToBottom.current && !currentArchive?.error && hasArchive && !loadingSession && !unavailable) void fetchEarlier()
      }
      const stop = async () => {
        if (!retained.binding) return
        try {
          const result = await retained.binding.session.cancel()
          if (result && result.ok === false) {
            setNotice({
              kind: 'error',
              text: t('chat.stopFailed', { message: (result.error && result.error.message) || '' }),
            })
          }
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t('chat.stopFailed', { message: error && error.message ? error.message : String(error) }),
          })
        }
      }
      const retryLast = async () => {
        if (!retained.binding || retrying) return
        setRetrying(true)
        setNotice(null)
        shouldStickToBottom.current = true
        try {
          const result = await retained.binding.session.prompt([], 'queue')
          if (!result || result.ok !== true) {
            const failure = result && result.error
            const detail = failure && (failure.message || failure.code)
              ? (failure.message || failure.code) : t('chat.replyFailedNoDetail')
            setNotice({ kind: 'error', text: t('chat.replyFailed', { message: detail }) })
          }
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t('chat.replyFailed', { message: error && error.message ? error.message : String(error) }),
          })
        } finally {
          setRetrying(false)
        }
      }
      const answerPendingInteraction = async (answer) => {
        if (!pendingInteraction || answeringPendingRef.current) return
        if (pendingApproval && pendingApproval.answerable === false) return
        answeringPendingRef.current = true
        setAnsweringPending(true)
        setNotice(null)
        shouldStickToBottom.current = true
        try {
          await pendingInteraction.answer(answer)
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t(pendingQuestion ? 'chat.questionFailed' : 'chat.approvalFailed', {
              message: error && error.message ? error.message : String(error),
            }),
          })
        } finally {
          answeringPendingRef.current = false
          setAnsweringPending(false)
        }
      }
      const openLocalFile = (rawPath) => {
        setNotice(null)
        const snapshot = sessions.list.getSnapshot()
        const summary = activeId && snapshot && snapshot.byId ? snapshot.byId[activeId] : undefined
        const home = remote && remote.$host && typeof remote.$host.home === 'string'
          ? remote.$host.home : undefined
        const path = resolveLocalFilePath(rawPath, summary && summary.cwd, home)
        const desktopFiles = remote && remote.desktopFiles
        if (!desktopFiles || typeof desktopFiles.open !== 'function') {
          setNotice({ kind: 'error', text: t('chat.openFileUnavailable', { path }) })
          return
        }
        if (path === '~' || path.startsWith('~/') || path.startsWith('~\\')) {
          setNotice({ kind: 'error', text: t('chat.openFileUnavailable', { path }) })
          return
        }
        if (isBlockedOpenPath(path)) {
          setNotice({ kind: 'error', text: t('chat.fileOpenBlocked', { path }) })
          return
        }
        setPendingOpenFile({ path })
      }
      const cancelOpenFile = () => {
        setPendingOpenFile(null)
        setNotice(null)
      }
      const confirmOpenFile = async () => {
        if (!pendingOpenFile || openingFile) return
        const path = pendingOpenFile.path
        const desktopFiles = remote && remote.desktopFiles
        if (!desktopFiles || typeof desktopFiles.open !== 'function') {
          setPendingOpenFile(null)
          setNotice({ kind: 'error', text: t('chat.openFileUnavailable', { path }) })
          return
        }
        setOpeningFile(true)
        setNotice({ kind: 'success', text: t('chat.fileOpening') })
        try {
          let timer
          const result = await Promise.race([
            desktopFiles.open({ path }),
            new Promise((_, reject) => {
              timer = setTimeout(() => reject(new Error(t('chat.openFileTimeout'))), 8000)
            }),
          ])
          clearTimeout(timer)
          if (!result || result.ok !== true) {
            const failure = result && result.error
            const message = failure && (failure.message || failure.code)
              ? (failure.message || failure.code) : t('chat.openFileUnavailable', { path })
            setNotice({ kind: 'error', text: t('chat.openFileFailed', { message }) })
          } else {
            setNotice({ kind: 'success', text: t('chat.fileOpened') })
          }
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t('chat.openFileFailed', { message: error && error.message ? error.message : String(error) }),
          })
        } finally {
          setOpeningFile(false)
          setPendingOpenFile(null)
        }
      }
      const previewPendingFile = async () => {
        if (!pendingOpenFile) return
        const path = pendingOpenFile.path
        setPendingOpenFile(null)
        setNotice(null)
        setFilePreview({ status: 'loading', path })
        try {
          const preview = await previewLocalFile(path)
          setFilePreview({ status: 'ready', ...preview })
        } catch (error) {
          setFilePreview({
            status: 'error',
            path,
            message: error && error.message ? error.message : t('chat.previewFailed'),
          })
        }
      }
      const sendMessage = async () => {
        const text = draft.trim()
        if (!text || sendingRef.current || unavailable || loadingSession) return
        sendingRef.current = true
        setSending(true)
        setNotice(null)
        setOptimistic(null)
        shouldStickToBottom.current = true
        let oneShot
        let targetId = activeId
        let targetSession = retained.binding ? retained.binding.session : null
        let createdConversationId = null
        let promptAccepted = false
        const targetTitle = activeConversation ? activeConversation.title : ''
        const baseline = items.filter(item => item.kind === 'user').length
        try {
          if (!targetId) {
            if (conversations.length >= 100) throw new Error(t('chat.conversationLimit'))
            let cwd
            if (state.spaces && chosenProject) {
              const resolved = await performAssistantAction('resolve-project', { cwd: chosenProject.cwd })
              if (resolved.outcome.key !== chosenProject.key) throw new Error('项目目录已变化，请重新选择。')
              cwd = resolved.outcome.cwd
            } else if (!state.spaces) {
              const workspaceSnapshot = await waitForWorkspaceSnapshot(workspaces)
              cwd = chooseWorkAssistantCwd(workspaceSnapshot)
            }
            const createdId = await sessions.create(cwd ? { cwd } : {})
            const added = await applyAction('conversation-add', 'add-conversation', { id: createdId, title: '', cwd, scene:newScene }, null)
            if (!added.ok) throw new Error(added.error || t('chat.createFailed', { message: '' }))
            createdConversationId = createdId
            targetId = createdId
            setActiveId(createdId)
            await sessions.refresh().catch(() => {})
            oneShot = sessions.retain(createdId, {
              source: 'workAssistant', connection: true, facets: { conversation: true },
            })
            const ready = await oneShot.ready
            targetSession = ready.session
          }
          if (!targetSession) throw new Error(t('chat.unavailable'))
          setOptimistic({ text, userCount: baseline })
          setDraft('')
          const blocks=[{type:'text',text}]
          if (targetId===state.remote?.sessionId && state.remote.recall) {
            const {outcome}=await performAssistantAction('remote-context-recall',{sessionId:targetId,text})
            if (outcome) blocks.push({type:'text',text:outcome})
          }
          const result = await targetSession.prompt(blocks, 'queue')
          if (!result || result.ok !== true) {
            const failure = result && result.error
            const detail = failure && (failure.message || failure.code) ? (failure.message || failure.code) : t('chat.unavailable')
            throw new Error(detail)
          }
          promptAccepted = true
          const title = targetTitle.length === 0 ? conversationTitleFromText(text) : ''
          const touch = await applyAction('conversation-touch', 'update-conversation', {
            id: targetId, acceptedText: text.length<=280 ? text : undefined,
            ...(title.length > 0 ? { title } : {}),
          }, null)
          const saved = touch.outcome?.capture
          if (saved) setNotice({kind:'success',text:saved.library+'记忆 · '+t(`cat.${saved.category}`)+(saved.pending?' · 待确认':' · 已自动记录')})
          if (touch.outcome?.captureError) setNotice({kind:'error',text:touch.outcome.captureError})
          if (touch.ok && title.length > 0) {
            try { await targetSession.rename(title) } catch {}
          }
        } catch (error) {
          setOptimistic(null)
          setDraft(current => current.length === 0 ? text : current)
          if (createdConversationId !== null && !promptAccepted) {
            await applyAction('conversation-rollback', 'remove-conversation', { id: createdConversationId }, null)
            setActiveId(null)
          }
          const message = error && error.message ? error.message : String(error)
          setNotice({ kind: 'error', text: t('chat.sendFailed', { message }) })
        } finally {
          if (oneShot) {
            try { oneShot.release() } catch {}
          }
          sendingRef.current = false
          setSending(false)
        }
      }
      const handleKeyDown = (event) => {
        if (event.key !== 'Enter' || event.shiftKey) return
        if (event.nativeEvent && (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)) return
        event.preventDefault()
        void sendMessage()
      }
      const loadOlder = async () => {
        if (!retained.binding) return
        try { await retained.binding.session.loadOlder() } catch {}
      }

      // An empty successor should show the previous exchange without a click.
      useEffect(()=>{
        if (hasArchive && !loadingSession && !unavailable && !currentArchive && !items.length && sessionSnapshot)
          void fetchEarlier()
      },[activeId,hasArchive,loadingSession,unavailable,!!sessionSnapshot,items.length,!!currentArchive])

      const showWelcome = !segmentIds.length && !loadingSession && !unavailable && timeline.length === 0
        && !optimistic && !running && !live.text && !live.reasoning

      const threadChildren = []
      if (hasArchive && !loadingSession && !unavailable) {
        threadChildren.push(h('div',{key:'archive',className:'wa-chat-load-older-wrap'},
          ActionButton({small:true,disabled:!!currentArchive?.busy,onClick:()=>void fetchEarlier()},
            t(currentArchive?.busy?'chat.loadingOlder':'chat.loadOlder')),
          currentArchive?.error && h('span',{role:'alert'},t('remote.gap'),
            ActionButton({small:true,onClick:()=>void fetchEarlier(true)},t('remote.skip')))))
      }
      if (sessionSnapshot && sessionSnapshot.hasMore && !unavailable) {
        threadChildren.push(h('div', { key: 'load-older', className: 'wa-chat-load-older-wrap' },
          ActionButton({
            small: true, disabled: Boolean(sessionSnapshot.loadingOlder), onClick: () => { void loadOlder() },
          }, sessionSnapshot.loadingOlder ? t('chat.loadingOlder') : t('chat.loadOlder'))))
      }
      if (sessionSnapshot && sessionSnapshot.historyLoadStatus === 'error' && !unavailable) {
        threadChildren.push(h('div', { key: 'load-older-error', className: 'wa-chat-inline-error', role: 'status' },
          t('chat.loadOlderFailed')))
      }
      if (loadingSession) {
        threadChildren.push(h('div', { key: 'loading-session', className: 'wa-loading' },
          h('span', { className: 'wa-spinner', 'aria-hidden': true }),
          h('span', null, t('chat.loadingSession'))))
      } else if (unavailable) {
        threadChildren.push(h('div', { key: 'unavailable', className: 'wa-empty wa-empty-tall' },
          h('p', { className: 'wa-empty-title' }, t('chat.unavailable')),
          unavailableDetail ? h('p', { className: 'wa-muted' }, unavailableDetail) : null,
          h('p', { className: 'wa-muted' }, t('chat.unavailableHint')),
          h('div', { className: 'wa-empty-actions' },
            ActionButton({ variant: 'primary', onClick: startNewConversation }, t('chat.new')),
            activeConversation ? ActionButton({
              onClick: () => { void removeConversation(activeConversation) },
            }, t('chat.remove')) : null)))
      } else if (showWelcome) {
        threadChildren.push(h(ChatWelcome, {
          key: 'welcome', t, profile: state.profile, onSuggestion: useSuggestion,
        }))
      } else {
        for (let index = 0; index < timeline.length; index += 1) {
          const block = timeline[index]
          if (block.segment) {
            threadChildren.push(h('div',{key:block.id,className:'wa-chat-message wa-chat-message-'+block.kind},
              h('small',{className:'wa-meta'},'#'+block.segment+' · '+(block.seq??'')+' '+(block.time?formatChatTime(block.time,t):'')),
              block.kind==='gap'?t('remote.gap'):h('div',{className:'wa-chat-bubble wa-chat-bubble-'+block.kind,
                style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},block.text)))
          } else if (block.kind === 'trace') {
            threadChildren.push(h(ChatTrace, {
              key: block.id, t, tools: block.tools,
              waitingName: pendingInteraction && lastRunningTool && block.tools.includes(lastRunningTool)
                ? traceWaitingName : null,
            }))
          } else {
            threadChildren.push(h(ChatMessage, {
              key: block.id, t, item: block, retrying,
              sourceSession:segmentIds.length?activeId:null,segmentCount:segmentIds.length,
              assistantName: state.profile.assistantName,
              onOpenFile: openLocalFile,
              onRetry: block.kind === 'error' && !running && index === timeline.length - 1 ? retryLast : undefined,
            }))
          }
        }
        if (optimistic) {
          threadChildren.push(h('div', { key: 'optimistic', className: 'wa-chat-message wa-chat-message-user' },
            h('div', { className: 'wa-chat-row wa-chat-row-user' },
              h('span', { className: 'wa-sr-only' }, t('chat.speakerUser')),
              h('div', { className: 'wa-chat-bubble wa-chat-bubble-user wa-chat-bubble-pending' }, optimistic.text)),
            h('div', { className: 'wa-chat-message-meta wa-chat-message-meta-user' }, t('chat.sending'))))
        }
        if (live.text.length > 0 || live.reasoning.length > 0) {
          threadChildren.push(h(ChatMessage, {
            key: 'live', t,
            item: { kind: 'assistant', text: live.text, reasoning: live.reasoning, interrupted: false },
            assistantName: state.profile.assistantName,
            onOpenFile: openLocalFile,
          }))
        }
        if (running && live.text.length === 0 && live.reasoning.length === 0) {
          threadChildren.push(h(ChatTyping, { key: 'typing', t, label: typingLabel }))
        }
      }

      return h(React.Fragment, null,
        h('div', {
          className: 'wa-chat-shell',
          onKeyDown: event => {
            if (event.key === 'Escape' && historyOpen) {
              event.stopPropagation()
              setHistoryOpen(false)
            }
          },
        },
          h(ChatHistory, {
            t, conversations, activeId, open: historyOpen,
            sessionList, pendingInteractions,
            onSelect: selectConversation, onNew: startNewConversation,
            onRemove: removeConversation, onClose: () => setHistoryOpen(false),
          }),
          h('main', { className: 'wa-chat-main' },
            h('header', { className: 'wa-chat-header' },
              ActionButton({
                small: true, className: 'wa-chat-menu', onClick: () => setHistoryOpen(value => !value),
                'aria-label': t('chat.history'),
                'aria-expanded': historyOpen, 'aria-controls': 'wa-chat-history',
              }, t('chat.back')),
              h('div', { className: 'wa-chat-title-wrap' },
                h('h1', { className: 'wa-chat-title' },
                  activeConversation ? (activeConversation.title || t('chat.untitled')) : t('chat.untitled')),
                h('p', { className: 'wa-chat-subtitle' }, t('chat.subtitle', { name: state.profile.assistantName }))),
              h('div', { className: 'wa-chat-header-actions' },
                pendingCount > 0 ? ActionButton({
                  small: true, onClick: () => onOpenPendingMemory(),
                }, t('chat.pendingReview', { n: pendingCount })) : null,
                ActionButton({ small: true, onClick: () => onOpenSettings('tasks') },
                  t('tasks.title') + (state.remoteRuntime?.taskCount ? ' · ' + state.remoteRuntime.taskCount : '')),
                ActionButton({ small: true, onClick: () => onOpenSettings('memory') }, h('span', null, t('chat.memorySettings'), syncDot(t, state))))),
            h('div',{className:'wa-scene-bar'},
              h('select',{className:'wa-select','aria-label':'任务场景',disabled:running,
                value:activeConversation ? activeConversation.scene || '自动' : newScene,
                onChange:e=>{
                  const scene = e.target.value
                  if (activeConversation) void applyAction('scene','update-conversation',{id:activeId,scene},null)
                  else changeScene(scene)
                }},['自动','日常','检索','开发','排障','设计','管理','学习'].map(s=>h('option',{key:s,value:s},'场景 · '+s))),
              state.spaces && activeConversation && h('small',{title:activeConversation.project?.cwd}, activeConversation.project
                ? activeConversation.project.name+' · '+activeConversation.project.cwd.split('/').pop()+' · 仅本机记忆'
                : '通用记忆'),
              state.spaces?.length>0 && !activeConversation && h(ProjectPicker,{
                state,applyAction,compact:true,selected:chosenProject,disabled:running,onChoose:chooseProject,
              }),
              activeConversation && ActionButton({small:true,onClick:async()=>{
                if (inspector?.id===activeId) return showInspector(null)
                try {
                  const result = await performAssistantAction('inspect-memory',{id:activeId})
                  showInspector({id:activeId,context:result.context})
                } catch(err) {setNotice({kind:'error',text:err.message})}
              }},inspector?.id===activeId?'收起记忆':'上次加载的记忆')),
            inspector && inspector.id===activeId && h('div',{className:'wa-recall'},
              inspector.context ? h(React.Fragment,null,
                h('strong',null,inspector.context.scene+' · 上次提示词中仍有效的记忆 '+inspector.context.items.length+' 条'),
                inspector.context.items.map((m,i)=>h('p',{key:i},h('span',{className:'wa-meta'},m.scope+' · '+m.reason+'　'),m.content)))
                : '本次启动后还没有该会话的加载记录。'),
            notice ? h('div', { className: 'wa-chat-notice' },
              h(NoticeBar, { t, notice, onClose: () => setNotice(null) })) : null,
            h('div', { className: 'wa-chat-scroll', ref: scrollRef, onScroll: handleScroll },
              h('div', {
                className: cx('wa-chat-thread', showWelcome && 'wa-chat-thread-empty'),
                'aria-live': 'off',
              }, ...threadChildren)),
            pendingOpenFile ? h(ChatFileOpenCard, {
              t, path: pendingOpenFile.path, busy: openingFile,
              onConfirm: confirmOpenFile, onPreview: previewPendingFile, onCancel: cancelOpenFile,
            }) : null,
            pendingApproval ? h(ChatApprovalCard, {
              t, approval: pendingApproval, reason: approvalReason, detail: approvalDetail,
              busy: answeringPending, onAnswer: answerPendingInteraction,
            }) : pendingQuestion ? h(ChatQuestionCard, {
              key: pendingQuestion.key || pendingQuestion.callId || 'question',
              t, pending: pendingQuestion, busy: answeringPending, onSubmit: answerPendingInteraction,
              onOpenFile: openLocalFile,
            }) : pendingUnknown ? h('div', { className: 'wa-chat-approval-wrap' },
              h('div', {
                className: 'wa-chat-approval', role: 'status', 'aria-label': t('chat.approvalWaiting'),
              },
              h('div', { className: 'wa-chat-approval-eyebrow' },
                h('span', { className: 'wa-chat-approval-dot', 'aria-hidden': true }),
                h('span', null, t('chat.approvalWaiting'))),
              h('div', { className: 'wa-chat-approval-title' }, t('chat.pendingUnsupported')),
              h('p', { className: 'wa-chat-approval-reason' }, t('chat.pendingUnsupportedHint')))) : null,
            h('div', { className: 'wa-chat-composer' },
              h('div', { className: 'wa-chat-composer-inner' },
                h('textarea', {
                  ref: inputRef, className: 'wa-chat-input', rows: 1,
                  value: draft, onChange: event => setDraft(event.target.value),
                  onKeyDown: handleKeyDown, placeholder: t('chat.placeholder'),
                  'aria-label': t('chat.placeholder'), disabled: unavailable,
                }),
                h('div', { className: 'wa-chat-composer-foot' },
                  h('span', { className: 'wa-chat-composer-hint' }, t('chat.composerHint')),
                  h('div', { className: 'wa-chat-composer-actions' },
                    sessionSnapshot && sessionSnapshot.running && retained.binding
                      ? ActionButton({ small: true, onClick: () => { void stop() } }, t('chat.stop')) : null,
                    ActionButton({
                      small: true, variant: 'primary',
                      disabled: !canSend, onClick: () => { void sendMessage() },
                    }, sending ? t('chat.sending') : t('chat.send'))
                  )
                )
              )
            )
          )
        ),
        filePreview ? h(FilePreviewDialog, {
          t,
          preview: filePreview,
          onClose: () => setFilePreview(null),
          onOpenInApp: () => {
            const path = filePreview.path
            setFilePreview(null)
            openLocalFile(path)
          },
        }) : null
      )
    }
