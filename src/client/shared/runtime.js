    const DICTS = { zh, en }
    const PRESETS = [
      { id: 'partner', role: 'preset.partner.role', tone: 'preset.partner.tone', replyStyle: 'preset.partner.replyStyle', principles: 'preset.partner.principles' },
      { id: 'coach', role: 'preset.coach.role', tone: 'preset.coach.tone', replyStyle: 'preset.coach.replyStyle', principles: 'preset.coach.principles' },
      { id: 'advisor', role: 'preset.advisor.role', tone: 'preset.advisor.tone', replyStyle: 'preset.advisor.replyStyle', principles: 'preset.advisor.principles' },
      { id: 'buddy', role: 'preset.buddy.role', tone: 'preset.buddy.tone', replyStyle: 'preset.buddy.replyStyle', principles: 'preset.buddy.principles' },
    ]

    function cx(...parts) {
      return parts.filter(Boolean).join(' ')
    }

    class ApiError extends Error {
      constructor(message, code) {
        super(message)
        this.name = 'ApiError'
        this.code = code || 'request_failed'
      }
    }

    async function requestApi(options) {
      let response
      try {
        response = await fetch(API_PATH, {
          credentials: 'same-origin',
          cache: 'no-store',
          ...options,
          headers: {
            accept: 'application/json',
            ...(options.headers || {}),
          },
        })
      } catch {
        throw new ApiError('network', 'network')
      }
      let payload
      try {
        payload = await response.json()
      } catch {
        payload = undefined
      }
      if (!response.ok || !payload || payload.ok !== true) {
        throw new ApiError(
          payload && typeof payload.error === 'string' ? payload.error : `HTTP ${response.status}`,
          payload && typeof payload.code === 'string' ? payload.code : 'request_failed',
        )
      }
      return payload
    }

    function fetchAssistantState() {
      return requestApi({ method: 'GET' })
    }

    function performAssistantAction(action, payload) {
      return requestApi({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, payload: payload || {} }),
      })
    }

    async function previewLocalFile(path) {
      const response = await requestApi({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'preview-local-file', payload: { path } }),
      })
      return response.preview
    }

    function pad2(value) {
      return String(value).padStart(2, '0')
    }

    function localDateInput(date) {
      return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
    }

    function isoToDateInput(value) {
      if (!value) return ''
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      return localDateInput(date)
    }

    function reminderDefaults() {
      const date = new Date(Date.now() + 60 * 60 * 1000)
      date.setMinutes(Math.ceil(date.getMinutes() / 5) * 5, 0, 0)
      return {
        date: localDateInput(date),
        time: `${pad2(date.getHours())}:${pad2(date.getMinutes())}`,
      }
    }

    function localTimeZone() {
      try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      } catch {
        return 'UTC'
      }
    }

    function formatShortDate(value, t) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '—'
      try {
        return new Intl.DateTimeFormat(t('date.locale'), {
          year: 'numeric', month: 'short', day: 'numeric',
        }).format(date)
      } catch {
        return isoToDateInput(value) || '—'
      }
    }

    function formatDateTime(value, t) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '—'
      try {
        return new Intl.DateTimeFormat(t('date.locale'), {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
        }).format(date)
      } catch {
        return date.toLocaleString()
      }
    }

    function formatChatTime(value, t, nowMs = Date.now()) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      const now = new Date(nowMs)
      const sameDay = date.getFullYear() === now.getFullYear()
        && date.getMonth() === now.getMonth() && date.getDate() === now.getDate()
      const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: false }
      let time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
      try {
        time = new Intl.DateTimeFormat(t('date.locale'), timeOptions).format(date)
      } catch {}
      if (sameDay) return time
      try {
        return new Intl.DateTimeFormat(t('date.locale'), {
          ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
          month: 'short', day: 'numeric', ...timeOptions,
        }).format(date)
      } catch {
        return `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${time}`
      }
    }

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

    function groupChatTimeline(items) {
      const blocks = []
      let trace = []
      const flush = () => {
        if (trace.length === 0) return
        blocks.push({ kind: 'trace', id: `trace-${trace[0].id}`, tools: trace })
        trace = []
      }
      const source = items || []
      for (let index = 0; index < source.length; index += 1) {
        const item = source[index]
        if (!item) continue
        if (item.kind === 'tool') {
          trace.push(item)
          continue
        }
        if (item.kind === 'assistant' && !item.text) {
          const keepInterrupted = item.interrupted === true
          const keepLastReasoning = index === source.length - 1 && Boolean(item.reasoning)
          if (!keepInterrupted && !keepLastReasoning) continue
          flush()
          blocks.push(item)
          continue
        }
        flush()
        blocks.push(item)
      }
      flush()
      return blocks
    }

    function pendingApprovalReason(pending, preferredLocale) {
      if (!pending) return ''
      const display = pending.displayReason
      if (display && typeof display === 'object') {
        let locale = typeof preferredLocale === 'string' && preferredLocale.length > 0 ? preferredLocale : 'zh'
        if (!preferredLocale) {
          try {
            locale = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang)
              || (typeof navigator !== 'undefined' && navigator.language) || 'zh'
          } catch {}
        }
        const preferred = display[locale] || display[String(locale).split('-')[0]]
        if (typeof preferred === 'string' && preferred.trim()) return preferred.trim()
        if (typeof display.zh === 'string' && display.zh.trim()) return display.zh.trim()
        if (typeof display.en === 'string' && display.en.trim()) return display.en.trim()
      }
      return typeof pending.reason === 'string' ? pending.reason.trim() : ''
    }

    function pendingApprovalDetail(entries, callId) {
      if (!callId) return ''
      for (const entry of entries || []) {
        if (!entry || entry.type !== 'event' || !entry.event || entry.event.type !== 'tool/call') continue
        const data = entry.event.data || {}
        if (data.callId !== callId) continue
        try {
          const args = JSON.parse(data.arguments || '{}')
          const detail = (args && (args.file_path || args.path || args.command || args.pattern))
            || (data.arguments ? String(data.arguments) : '')
          const text = String(detail).trim()
          return text.length > 600 ? `${text.slice(0, 600)}…` : text
        } catch {
          const text = String(data.arguments || '').trim()
          return text.length > 600 ? `${text.slice(0, 600)}…` : text
        }
      }
      return ''
    }

    function decodeLocalPath(target) {
      let value = typeof target === 'string' ? target : ''
      if (value.startsWith('<') && value.endsWith('>')) value = value.slice(1, -1)
      try {
        return decodeURIComponent(value)
      } catch {
        return value
      }
    }

    function isLocalFileLinkTarget(target) {
      if (typeof target !== 'string' || target.length === 0) return false
      if (target.startsWith('#')) return false
      if (/^[A-Za-z]:[\\/]/.test(target)) return true
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)) return false
      return true
    }

    function isPathLikeOpenTarget(value) {
      const text = typeof value === 'string' ? value.trim() : ''
      if (text.length === 0 || text.length > 1024 || /\s/.test(text)) return false
      if (!isLocalFileLinkTarget(text)) return false
      if (/^(?:~[\\/]|\.{1,2}[\\/]|[A-Za-z]:[\\/]|\\\\)/.test(text)) return true
      if (text.startsWith('/')) {
        const parts = text.split('/').filter(Boolean)
        return parts.length >= 2 || (parts.length === 1 && parts[0].includes('.'))
      }
      return false
    }

    function appendPlainTextWithPaths(nodes, text, onOpenFile, keyPrefix) {
      if (!onOpenFile || typeof text !== 'string' || text.length === 0) {
        nodes.push(text)
        return
      }
      const pattern = /(?<![A-Za-z0-9_:/])(?:~[\\/]|\.{1,2}[\\/]|\/|\\\\|[A-Za-z]:[\\/])[^\s"'<>()[\]{}，。；：、！？`]+/g
      let last = 0
      let match
      let sequence = 0
      while ((match = pattern.exec(text)) !== null) {
        const raw = match[0]
        const candidate = raw.replace(/[.,;:!?]+$/, '')
        if (candidate.length === 0 || !isPathLikeOpenTarget(candidate)) continue
        if (match.index > last) nodes.push(text.slice(last, match.index))
        nodes.push(h('button', {
          key: `${keyPrefix}-path-${match.index}-${sequence++}`,
          type: 'button',
          className: 'wa-md-file wa-md-file-inline',
          title: candidate,
          onClick: () => { void onOpenFile(candidate) },
        }, candidate))
        last = match.index + candidate.length
        const trailing = raw.slice(candidate.length)
        if (trailing.length > 0) {
          nodes.push(trailing)
          last += trailing.length
        }
      }
      if (last < text.length) nodes.push(text.slice(last))
    }

    function resolveLocalFilePath(target, cwd, home) {
      let path = decodeLocalPath(target)
      const hashIndex = path.indexOf('#')
      if (hashIndex >= 0) path = path.slice(0, hashIndex)
      const queryIndex = path.indexOf('?')
      if (queryIndex >= 0) path = path.slice(0, queryIndex)
      if ((path === '~' || path.startsWith('~/') || path.startsWith('~\\'))
        && typeof home === 'string' && home.length > 0) {
        const separator = /^[A-Za-z]:\\/.test(home) || (home.includes('\\') && !home.includes('/')) ? '\\' : '/'
        const rest = path.replace(/^~[\\/]?/, '')
        path = `${home.replace(/[\\/]+$/, '')}${rest.length > 0 ? `${separator}${rest}` : ''}`
      }
      if (path === '~' || path.startsWith('~/') || path.startsWith('~\\')) return path
      if (path.startsWith('/') || path.startsWith('\\\\') || /^[A-Za-z]:[\\/]/.test(path)) return path
      if (typeof cwd === 'string' && cwd.length > 0) {
        const separator = /^[A-Za-z]:\\/.test(cwd) || (cwd.includes('\\') && !cwd.includes('/')) ? '\\' : '/'
        return `${cwd.replace(/[\\/]+$/, '')}${separator}${path.replace(/^(?:\.?[\\/])+/, '')}`
      }
      return path
    }

    const BLOCKED_OPEN_EXTENSIONS = new Set([
      'app', 'command', 'sh', 'bash', 'zsh', 'csh', 'ksh', 'fish', 'bat', 'cmd',
      'exe', 'com', 'msi', 'pif', 'scr', 'vbs', 'vbe', 'wsf', 'wsh', 'ps1', 'psm1',
      'jar', 'scpt', 'applescript', 'webloc', 'desktop', 'workflow', 'action',
      'terminal', 'tool', 'inetloc', 'url',
    ])

    function isBlockedOpenPath(path) {
      const clean = String(path || '').split('#')[0].split('?')[0].replace(/[\\/]+$/, '')
      const lower = clean.toLowerCase()
      if (lower.endsWith('.app') || lower.includes('.app/') || lower.includes('.app\\')) return true
      const name = lower.slice(Math.max(lower.lastIndexOf('/'), lower.lastIndexOf('\\')) + 1)
      const dot = name.lastIndexOf('.')
      if (dot <= 0 || dot === name.length - 1) return false
      return BLOCKED_OPEN_EXTENSIONS.has(name.slice(dot + 1))
    }

    function buildQuestionAnswerItems(questions, selections) {
      const answers = []
      for (const question of questions || []) {
        if (!question || typeof question.id !== 'string') continue
        const current = selections && selections[question.id]
        let selected = current && Array.isArray(current.selected)
          ? current.selected.filter(value => typeof value === 'string') : []
        const custom = current && typeof current.custom === 'string' ? current.custom.trim() : ''
        if (custom.length > 0 && question.multiSelect !== true) selected = []
        answers.push(custom ? { id: question.id, selected, custom } : { id: question.id, selected })
      }
      return answers
    }

    function repeatLabel(kind, t) {
      if (kind === 'at' || kind === 'after') return t('repeat.at')
      if (kind === 'daily' || kind === 'every') return kind === 'daily' ? t('repeat.daily') : t('repeat.other')
      if (kind === 'weekly') return t('repeat.weekly')
      if (kind === 'cron' || kind === 'rrule') return t('repeat.other')
      return t('repeat.unknown')
    }

    function isExpiredMemory(memory, now) {
      return memory.scope === 'short'
        && memory.status === 'active'
        && typeof memory.expiresAt === 'string'
        && Date.parse(memory.expiresAt) <= now
    }

    function NavSpark(props) {
      const size = props && props.size ? props.size : 18
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        'aria-hidden': true, style: { display: 'block' },
      },
      h('path', {
        d: 'M12 2.8c0 5.2-2.4 8-7.5 8 5.1 0 7.5 2.8 7.5 8 0-5.2 2.4-8 7.5-8-5.1 0-7.5-2.8-7.5-8Z',
        fill: 'currentColor',
      }),
      h('circle', { cx: 19.2, cy: 18.4, r: 1.35, fill: 'currentColor', opacity: 0.55 }))
    }

    function CapabilityIcon({ name, size = 18 }) {
      const common = {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, className: 'wa-svg',
      }
      if (name === 'search') {
        return h('svg', common, h('circle', { cx: 11, cy: 11, r: 7 }), h('path', { d: 'm16.5 16.5 4.5 4.5' }))
      }
      if (name === 'reminder') {
        return h('svg', common,
          h('path', { d: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9' }),
          h('path', { d: 'M10 21h4' }))
      }
      if (name === 'meeting') {
        return h('svg', common,
          h('path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }),
          h('circle', { cx: 9, cy: 7, r: 4 }),
          h('path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }),
          h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }))
      }
      if (name === 'weekly') {
        return h('svg', common,
          h('rect', { x: 3, y: 4, width: 18, height: 17, rx: 2 }),
          h('path', { d: 'M8 2v4M16 2v4M3 10h18M8 14h3M8 17.5h6' }))
      }
      if (name === 'doc') {
        return h('svg', common,
          h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
          h('path', { d: 'M14 2v6h6M8 13h8M8 17h6' }))
      }
      if (name === 'code') {
        return h('svg', common,
          h('path', { d: 'm16 18 6-6-6-6M8 6l-6 6 6 6M14 4l-4 16' }))
      }
      if (name === 'stats') {
        return h('svg', common,
          h('path', { d: 'M4 20V11M10 20V4M16 20v-7M22 20V7' }))
      }
      return h('svg', common,
        h('circle', { cx: 12, cy: 12, r: 9 }),
        h('path', { d: 'm15.8 8.2-2.1 5.5-5.5 2.1 2.1-5.5 5.5-2.1Z' }))
    }

    function ActionButton({ variant = 'secondary', small = false, className, type = 'button', children, ...rest }, directChildren) {
      const label = children === undefined ? directChildren : children
      return h('button', {
        type,
        className: cx(
          'wa-btn',
          variant === 'primary' && 'wa-btn-primary',
          variant === 'ghost' && 'wa-btn-ghost',
          variant === 'danger' && 'wa-btn-danger',
          small && 'wa-btn-sm',
          className,
        ),
        ...rest,
      }, label)
    }

    function ProgressBar({ value, label }) {
      const safe = Math.max(0, Math.min(100, Number(value) || 0))
      return h('div', {
        className: 'wa-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100,
        'aria-valuenow': safe, 'aria-label': label,
      }, h('span', { style: { width: `${safe}%` } }))
    }

    function ReminderComposer({ t, busy, runAction, prefill, onClose }) {
      const formId = useId()
      const titleId = `${formId}-title`
      const repeatId = `${formId}-repeat`
      const dateId = `${formId}-date`
      const timeId = `${formId}-time`
      const noteId = `${formId}-note`
      const headingId = `${formId}-heading`
      const defaults = useMemo(() => reminderDefaults(), [])
      const [title, setTitle] = useState(prefill && prefill.title ? prefill.title : '')
      const [note, setNote] = useState(prefill && prefill.note ? prefill.note : '')
      const [repeat, setRepeat] = useState(prefill && prefill.repeat === 'daily' ? 'daily' : 'once')
      const [date, setDate] = useState(prefill && prefill.date ? prefill.date : defaults.date)
      const [time, setTime] = useState(prefill && prefill.time ? prefill.time : defaults.time)
      const timeZone = localTimeZone()
      const titleRef = useRef(null)
      const isBusy = busy === 'reminder'

      useEffect(() => {
        if (titleRef.current) titleRef.current.focus()
      }, [])

      const submit = async (event) => {
        event.preventDefault()
        if (isBusy) return
        const payload = {
          title,
          note,
          repeat,
          time,
          timeZone,
          ...(repeat === 'once' ? { date } : {}),
        }
        const ok = await runAction('reminder', 'create-reminder', payload, t('reminder.created'))
        if (ok) onClose()
      }

      return h('section', {
        className: 'wa-form-card',
        'aria-labelledby': headingId,
        onKeyDown: (event) => {
          if (event.key === 'Escape' && !isBusy) {
            event.stopPropagation()
            onClose()
          }
        },
      },
      h('div', { className: 'wa-form-head' },
        h('div', null,
          h('span', { className: 'wa-kicker' }, t('home.reminders')),
          h('h3', { id: headingId }, t('reminder.form.createTitle'))),
        h('button', {
          type: 'button', className: 'wa-row-x wa-row-x-large',
          'aria-label': t('common.close'), onClick: onClose, disabled: isBusy,
        }, '×')),
      h('form', { onSubmit: submit, noValidate: false },
        h('div', { className: 'wa-form-grid' },
          h('div', { className: 'wa-field wa-field-wide' },
            h('label', { htmlFor: titleId }, t('reminder.form.title')),
            h('input', {
              id: titleId, ref: titleRef, className: 'wa-input', type: 'text',
              value: title, onChange: event => setTitle(event.target.value),
              placeholder: t('reminder.form.titlePlaceholder'), maxLength: 120, required: true,
            })),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: repeatId }, t('reminder.form.repeat')),
            h('select', {
              id: repeatId, className: 'wa-select', value: repeat,
              onChange: event => setRepeat(event.target.value),
            },
            h('option', { value: 'once' }, t('repeat.at')),
            h('option', { value: 'daily' }, t('repeat.daily')))),
          repeat === 'once' ? h('div', { className: 'wa-field' },
            h('label', { htmlFor: dateId }, t('reminder.form.date')),
            h('input', {
              id: dateId, className: 'wa-input', type: 'date', value: date,
              onChange: event => setDate(event.target.value), required: true,
            })) : null,
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: timeId }, t('reminder.form.time')),
            h('input', {
              id: timeId, className: 'wa-input', type: 'time', value: time,
              onChange: event => setTime(event.target.value), required: true,
            })),
          h('div', { className: 'wa-field wa-field-wide' },
            h('label', { htmlFor: noteId }, t('reminder.form.note')),
            h('textarea', {
              id: noteId, className: 'wa-textarea', rows: 2,
              value: note, onChange: event => setNote(event.target.value),
              placeholder: t('reminder.form.notePlaceholder'), maxLength: 500,
            }))),
        h('div', { className: 'wa-form-foot' },
          h('span', { className: 'wa-meta' }, t('reminder.form.timezone', { zone: timeZone })),
          h('div', { className: 'wa-form-actions' },
            ActionButton({ onClick: onClose, disabled: isBusy }, t('common.cancel')),
            ActionButton({ variant: 'primary', type: 'submit', disabled: isBusy }, isBusy ? t('common.saving') : t('reminder.form.save'))))))
    }
