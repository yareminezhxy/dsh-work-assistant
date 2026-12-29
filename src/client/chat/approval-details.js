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
