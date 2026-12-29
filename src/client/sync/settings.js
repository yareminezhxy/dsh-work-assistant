    function syncDot(t, state) {
      return state.sync?.watch?.notify
        ? h('span', { className: 'wa-sync-dot', role: 'img', title: t('watch.alert'), 'aria-label': t('watch.alert') })
        : null
    }

    function WatchCard({ t, sync, busy, applyAction }) {
      const watch = sync.watch
      if (!watch) return h('p', { className: 'wa-meta' }, t('watch.restart'))
      const saving = Boolean(busy)
      const update = patch => applyAction('sync-options', 'sync-options', {
        enabled: watch.enabled, minutes: watch.minutes, ...patch,
      })
      const checking = busy === 'sync-check' || watch.checking
      return h('section', { className: 'wa-card wa-stack' },
        h('div', { className: 'wa-card-head' },
          h('h3', { className: 'wa-card-title' }, t('watch.title')),
          h('strong', { role: 'status', className: 'wa-sync-state wa-sync-' + watch.state },
            checking ? t('watch.checking') : t(`watch.${watch.state}`))),
        watch.error ? h('div', { className: 'wa-notice wa-notice-error' }, watch.error) : null,
        sync.syncedAt && ['unknown', 'error', 'missing'].includes(watch.state)
          ? h('div', { className: 'wa-meta' }, sync.dirty ? t('sync.dirty') : t('sync.clean')) : null,
        watch.available ? h('div', { className: 'wa-meta', style: { overflowWrap: 'anywhere' } },
          watch.url + ' · ' + watch.branch + (watch.head ? ' · ' + watch.head.slice(0, 8) : ''))
          : h('div', { className: 'wa-meta' }, t('watch.setup')),
        h('div', { className: 'wa-meta' }, t('watch.checked') + ' · ' +
          (watch.checkedAt ? formatDateTime(watch.checkedAt, t) : '—') + '　' + t('sync.last') + ' · ' +
          (sync.syncedAt ? formatDateTime(sync.syncedAt, t) : '—')),
        h('div', { className: 'wa-watch-controls' },
          h('label', null, h('input', { type: 'checkbox', checked: watch.enabled, disabled: saving,
            onChange: e => update({ enabled: e.target.checked }) }), ' ', t('watch.auto')),
          h('select', { className: 'wa-select', 'aria-label': t('watch.interval'), value: watch.minutes,
            disabled: saving || !watch.enabled, onChange: e => update({ minutes: Number(e.target.value) }) },
            [5, 15, 30, 60, 120].map(n => h('option', { key: n, value: n }, t('watch.minutes', { n })))),
          ActionButton({ small: true, disabled: saving || checking || !watch.available,
            onClick: () => applyAction('sync-check', 'sync-check', { reason: 'manual' }) }, t('watch.refresh'))),
        h('div', { className: 'wa-meta' }, t('watch.hint')))
    }

    function SyncTab({ t, state, busy, applyAction, setState }) {
      const sync = state.sync || {}
      const saved = sync.draft || {}
      const [draft, setUrl] = useState(saved.url || sync.url || '')
      const url = sync.boundUrl || draft
      const [method, setMethod] = useState(saved.method || (sync.url ? sync.url.startsWith('git@') ? 'ssh' : 'https' : 'token'))
      const auth = sync.boundUrl ? 'token' : method
      const [username, setUsername] = useState(sync.username || saved.username || '')
      const token = useRef(null)
      const [keys, setKeys] = useState(null)
      const [copy, setCopy] = useState(null)
      const [connection, setConnection] = useState('')
      const [removing, setRemoving] = useState(false)
      const [branch, setBranch] = useState(saved.branch || sync.branch || 'main')
      const [privateRepo, setPrivate] = useState(false)
      const [plan, setPlan] = useState(null)
      const locked = Boolean(busy)
      const edited = useRef(false)
      const [saveError, setSaveError] = useState('')
      useEffect(() => {
        if (!edited.current || !url.trim() || !branch.trim() || !(sync.keychainProtocol >= 3)) return
        const timer = setTimeout(async () => {
          try {
            const response = await performAssistantAction('sync-draft', { url, branch, method: auth, username })
            setState(previous => previous && ({ ...previous, sync: response.state.sync }))
            setSaveError('')
          } catch (error) { setSaveError(error.message || t('loadError')) }
        }, 450)
        return () => clearTimeout(timer)
      }, [url, branch, auth, username, sync.keychainProtocol])
      const needsRestart = auth === 'token' && !(sync.keychainProtocol >= 3)
      const canTest = !needsRestart && !locked && !sync.lockError && privateRepo && url.trim() && branch.trim()
      const ready = Boolean(canTest && (auth !== 'token' || sync.boundUrl))
      const reset = () => {
        edited.current = true
        setConnection('')
        setPrivate(false)
        setRemoving(false)
        setPlan(null)
        if (token.current) token.current.value = ''
      }
      const changeMethod = next => {
        reset()
        setMethod(next)
        setUrl(url.trim().replace(/^(https:\/\/gitee\.com\/|git@gitee\.com:)/,
          next === 'ssh' ? 'git@gitee.com:' : 'https://gitee.com/'))
      }
      const connect = async action => {
        const payload = { url, branch, privateRepo, method: auth, username }
        if (action === 'sync-bind') {
          Object.assign(payload, { username: username.trim(), token: token.current.value, confirm: true })
          token.current.value = ''
        }
        if (action === 'sync-unbind') payload.confirm = true
        setPlan(null)
        setConnection('')
        const result = await applyAction(action, action, payload)
        if (!result.ok) {
          setConnection(result.error)
          if (action === 'sync-bind') {
            try {
              const response = await fetchAssistantState()
              setState(previous => previous && ({ ...previous, sync: response.state.sync }))
              if (response.state.sync?.draft?.username) setUsername(response.state.sync.draft.username)
            } catch { /* Preserve the original authentication error. */ }
          }
          return
        }
        if (action === 'sync-unbind') {
          reset()
          setUrl(url)
          setMethod('token')
          setUsername(sync.username || username)
          return
        }
        setConnection(result.outcome.status === 'empty' ? t('sync.empty')
          : result.outcome.status === 'missing' ? t('sync.missing') : t('sync.ok'))
      }
      const scan = async () => {
        setCopy(null)
        const result = await applyAction('sync-keys', 'sync-keys', {})
        setKeys(result.ok ? result.outcome.keys : null)
      }
      const copyKey = async item => {
        try {
          await navigator.clipboard.writeText(item.key)
          setCopy({ name: item.name, done: true })
        } catch { setCopy({ name: item.name, done: false }) }
      }
      const preview = async mode => {
        setPlan(null)
        const result = await applyAction('sync-preview', 'sync-preview', { mode, url, branch, privateRepo, method: auth, username })
        if (result.ok) setPlan(result.outcome)
      }
      const confirm = async () => {
        const id = plan.id
        setPlan(null)
        await applyAction('sync-confirm', 'sync-confirm', { id, confirm: true }, t('sync.done'))
        setPrivate(false)
      }
      const field = (id, label, value, set, placeholder) => h('div', { className: 'wa-field' },
        h('label', { htmlFor: id }, label),
        h('input', { id, value, className: 'wa-input', placeholder, disabled: locked || Boolean(sync.boundUrl && id === 'wa-sync-url'), autoComplete: 'off',
          onChange: event => {
            const value = event.target.value
            reset()
            set(value)
            if (id === 'wa-sync-url' && value.startsWith('git@')) setMethod('ssh')
            if (id === 'wa-sync-url' && value.startsWith('https:') && auth === 'ssh') setMethod('https')
          } }))
      const delta = (label, counts) => h('p', { className: 'wa-meta' }, label + ' · ' + t('sync.delta', counts))
      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' }, h('div', null,
          h('h2', null, t('sync.title')), h('p', null, t('sync.intro')))),
        h(WatchCard, { t, sync, busy, applyAction }),
        h('section', { className: 'wa-card wa-stack' },
          sync.revision ? h('div', { className: 'wa-meta' }, sync.url + ' · ' + sync.branch + ' · ' + sync.revision.slice(0, 8)) : null,
          saveError ? h('p', { role: 'alert', className: 'wa-meta' }, saveError) : null,
          needsRestart ? h('p', { role: 'alert', className: 'wa-notice wa-notice-error' }, t('sync.restart')) : null,
          sync.lockError ? h('p', { role: 'alert' }, sync.lockError) : null,
          sync.boundUrl ? h('div', { className: 'wa-card-head' },
            h('strong', null, t('sync.bound') + ' · ' + sync.username),
            ActionButton({ disabled: locked, onClick: () => setRemoving(!removing) },
              removing ? t('sync.cancel') : t('sync.unbind'))) :
            h('label', { className: 'wa-field' }, t('sync.auth'),
              h('select', { className: 'wa-select', value: auth, disabled: locked, onChange: e => changeMethod(e.target.value) },
                h('option', { value: 'token' }, t('sync.pat')),
                h('option', { value: 'ssh' }, 'SSH'),
                h('option', { value: 'https' }, t('sync.system')))),
          removing && sync.boundUrl ? ActionButton({ disabled: locked, onClick: () => connect('sync-unbind') }, t('sync.remove')) : null,
          field('wa-sync-url', t('sync.url'), url, setUrl, auth === 'ssh' ? 'git@gitee.com:owner/repo.git' : 'https://gitee.com/owner/repo.git'),
          field('wa-sync-branch', t('sync.branch'), branch, setBranch, 'main'),
          !sync.boundUrl && auth === 'token' ? h('div', { className: 'wa-stack' },
            h('p', { className: 'wa-meta' }, t('sync.guide')),
            field('wa-login', t('sync.login'), username, setUsername, ''),
            h('label', { className: 'wa-field' }, t('sync.secret'),
              h('input', { ref: token, type: 'password', autoComplete: 'new-password', className: 'wa-input', disabled: locked || needsRestart }))) : null,
          auth === 'https' ? h('p', { className: 'wa-meta' }, t('sync.https')) : null,
          auth === 'ssh' ? h('div', { className: 'wa-stack' },
            h('p', { className: 'wa-meta' }, t('sync.ssh')),
            ActionButton({ disabled: locked, onClick: scan }, t('sync.scan')),
            keys && !keys.length ? h('p', { className: 'wa-meta' }, t('sync.none')) : null,
            (keys || []).map(item => h('div', { key: item.name },
              h('div', { className: 'wa-meta', style: { overflowWrap: 'anywhere' } }, item.name + ' · ' + item.fingerprint),
              ActionButton({ onClick: () => copyKey(item) }, copy?.name === item.name && copy.done ? t('sync.copied') : t('sync.copy')),
              copy?.name === item.name && !copy.done ? h('label', { className: 'wa-field' }, t('sync.manual'),
                h('textarea', { readOnly: true, value: item.key, onFocus: e => e.target.select() })) : null))) : null,
          h('label', { className: 'wa-meta' }, h('input', { type: 'checkbox', checked: privateRepo, disabled: locked,
            onChange: e => { setPrivate(e.target.checked); setPlan(null) } }), ' ', t('sync.private')),
          h('div', { className: 'wa-form-actions' },
            auth === 'token' && !sync.boundUrl
              ? ActionButton({ disabled: !canTest || !username.trim(), onClick: () => connect('sync-bind') }, t('sync.bind'))
              : ActionButton({ disabled: !canTest, onClick: () => connect('sync-test') }, t('sync.test')),
            ActionButton({ disabled: !ready, onClick: () => preview('pull') }, t('sync.pull')),
            ActionButton({ variant: 'primary', disabled: !ready, onClick: () => preview('push') }, t('sync.push')))),
        connection ? h('p', { role: 'status', className: 'wa-meta' }, connection) : null,
        sync.backup ? h('section', { className: 'wa-card' },
          h('p', { className: 'wa-meta' }, t('sync.backup') + ' · ' + formatDateTime(Number(sync.backup.split('-')[2]), t)),
          ActionButton({ disabled: locked, onClick: () => preview('restore') }, t('sync.restore'))) : null,
        locked ? h('p', { role: 'status', className: 'wa-meta' }, t('sync.pending')) : null,
        plan ? h('section', { className: 'wa-card', 'aria-live': 'polite' },
          h('h3', { className: 'wa-card-title' }, plan.mode === 'push' ? t('sync.upload') : t('sync.replace')),
          plan.revision ? h('p', { className: 'wa-meta' }, t('sync.rev') + ' · ' + plan.revision.slice(0, 8)) : null,
          h('p', { className: 'wa-meta' }, plan.changes.profile ? t('sync.changed') : t('sync.same')),
          delta(t('sync.memories'), plan.changes.memories), delta(t('sync.goals'), plan.changes.goals),
          h('details', { className: 'wa-meta' },
            h('summary', null, t('sync.inspect')),
            h('pre', { style: { maxHeight: '260px', overflow: 'auto', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } },
              JSON.stringify(plan.snapshot, null, 2))),
          h('div', { className: 'wa-form-actions' },
            ActionButton({ disabled: locked, onClick: () => setPlan(null) }, t('sync.cancel')),
            ActionButton({ variant: 'primary', disabled: locked, onClick: confirm },
              plan.mode === 'push' ? t('sync.confirmPush') : plan.mode === 'pull' ? t('sync.confirmPull') : t('sync.confirmRestore')))) : null)
    }
