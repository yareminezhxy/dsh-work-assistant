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
