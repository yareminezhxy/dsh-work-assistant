    function SettingsView(props) {
      const {
        t, state, view, onSelectView, busy, runAction, notice, setNotice,
        memoryFilter, setMemoryFilter, memoryLibrary, setMemoryLibrary, onBack, onReviewReminder, reminderPrefill,
        onOpenRemoteSession,
      } = props
      const pendingCount = state.summary ? state.summary.pendingMemories : 0
      const tabs = [
        { id: 'spaces', label: '工作空间', badge: 0 },
        { id: 'tasks', label: t('tasks.title'), badge: state.remoteRuntime?.taskCount || 0 },
        { id: 'memory', label: t('tab.memory'), badge: pendingCount },
        { id: 'growth', label: t('tab.growth'), badge: 0 },
        { id: 'settings', label: t('tab.settings'), badge: 0 },
        { id: 'reminders', label: t('tab.reminders'), badge: 0 },
        { id: 'sync', label: t('tab.sync'), badge: 0 },
        { id: 'remote', label: t('tab.remote'), badge: state.remoteRuntime && state.remoteRuntime.pendingBinding ? 1 : 0 },
      ]
      let panel
      if (view === 'spaces') {
        panel = h('div', { className: 'wa-stack' },
          h(Spaces, {state,runAction,busy,t}),
          h(NativeWorkspaceBrowser, {
            t, linkedRemote: state.remote, sessions: props.sessions, workspaces: props.workspaces, uiWorkspace: props.uiWorkspace,
          }))
      } else if (view === 'tasks') {
        panel = h(TaskCenter, {
          sessions:props.sessions, workspaces:props.workspaces, uiWorkspace:props.uiWorkspace,
          t, state, busy, runAction, applyAction: props.applyAction, setState: props.setState, onOpenSession: onOpenRemoteSession,
          onOpenPendingMemory: libraryKey => {
            setMemoryFilter('pending')
            setMemoryLibrary(typeof libraryKey === 'string' ? libraryKey : '')
            onSelectView('memory')
          },
        })
      } else if (view === 'memory') {
        panel = h(MemoryCenter, {
          t, state, busy, runAction, filter: memoryFilter, setFilter: setMemoryFilter,
          applyAction:props.applyAction,
          initialLibrary: memoryFilter === 'pending'
            ? (memoryLibrary || '')
            : state.conversations.find(c => c.id === props.activeId)?.project?.key,
        })
      } else if (view === 'growth') {
        panel = h(GrowthTab, { t, state, busy, runAction, onReviewReminder })
      } else if (view === 'settings') {
        panel = h(SettingsTab, { t, state, busy, runAction })
      } else if (view === 'sync') {
        panel = h(SyncTab, { t, state, busy, applyAction: props.applyAction, setState: props.setState })
      } else if (view === 'remote') {
        panel = h(RemoteTab, { t, state, busy, runAction, workspaces: props.workspaces, onOpenSession: onOpenRemoteSession })
      } else {
        panel = h(RemindersTab, {
          key: reminderPrefill ? JSON.stringify(reminderPrefill) : 'blank',
          t, state, busy, runAction, prefill: reminderPrefill,
        })
      }
      return h('div', { className: 'wa-root wa-page' },
        h('div', { className: 'wa-shell' },
          h('header', { className: 'wa-heading' },
            h('div', { className: 'wa-heading-copy' },
              h('div', { className: 'wa-eyebrow' }, t('title')),
              h('h1', null, view === 'tasks' ? t('tasks.title') : t('settings.title')),
              view === 'tasks' ? null : h('p', { className: 'wa-subtitle' }, t('subtitle'))),
            h('div', { className: 'wa-heading-actions' },
              ActionButton({ variant: 'primary', onClick: onBack }, t('settings.back')))),
          h('nav', { className: 'wa-tabs', 'aria-label': t('tabs') },
            tabs.map(item => h('button', {
              key: item.id, type: 'button', className: 'wa-tab',
              'aria-current': view === item.id ? 'true' : undefined,
              onClick: () => onSelectView(item.id),
            }, item.label, item.id === 'sync' ? syncDot(t, state) : null, item.badge > 0 ? h('span', { className: 'wa-tab-badge' }, String(item.badge)) : null))),
          h('div', { className: 'wa-notice-slot' },
            notice ? h(NoticeBar, { t, notice, onClose: () => setNotice(null) }) : null),
          h('section', { className: 'wa-panel', 'aria-label': t('settings.title') }, panel)))
    }
