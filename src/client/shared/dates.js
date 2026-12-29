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
