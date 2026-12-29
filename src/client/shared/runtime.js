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
