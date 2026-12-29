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
