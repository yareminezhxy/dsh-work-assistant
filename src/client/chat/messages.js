    function ChatWelcome({ t, profile, onSuggestion }) {
      const suggestions = [
        'chat.suggest.meeting', 'chat.suggest.weekly',
        'chat.suggest.search', 'chat.suggest.coach',
      ]
      return h('div', { className: 'wa-chat-welcome' },
        h('div', { className: 'wa-chat-welcome-mark', 'aria-hidden': true }, h(NavSpark, { size: 22 })),
        h('h2', null, t('chat.welcomeTitle')),
        h('p', null, t('chat.welcomeSubtitle', { name: profile.assistantName })),
        h('span', { className: 'wa-chat-capabilities' }, t('chat.capabilities')),
        h('div', { className: 'wa-chat-suggestions' }, suggestions.map(key => h('button', {
          key, type: 'button', className: 'wa-chat-suggestion', onClick: () => onSuggestion(t(key)),
        },
        h('span', { className: 'wa-chat-suggestion-plus', 'aria-hidden': true }, '+'),
        h('span', null, t(key))))))
    }

    function renderInlineMarkdown(text, onOpenFile) {
      const nodes = []
      const pattern = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^\s)]+\))/g
      let last = 0
      let match
      while ((match = pattern.exec(text)) !== null) {
        if (match.index > last) {
          appendPlainTextWithPaths(nodes, text.slice(last, match.index), onOpenFile, `inline-${match.index}-text`)
        }
        const token = match[0]
        const key = `inline-${match.index}`
        if (token.startsWith('**')) {
          nodes.push(h('strong', { key }, token.slice(2, -2)))
        } else if (token.startsWith('`')) {
          const codeText = token.slice(1, -1)
          if (onOpenFile && isPathLikeOpenTarget(codeText)) {
            nodes.push(h('button', {
              key, type: 'button', className: 'wa-md-file wa-md-file-code', title: codeText,
              onClick: () => { void onOpenFile(codeText) },
            }, codeText))
          } else {
            nodes.push(h('code', { key, className: 'wa-md-inline-code' }, codeText))
          }
        } else {
          const link = /^\[([^\]]+)\]\(([^\s)]+)\)$/.exec(token)
          if (link && /^https?:\/\//i.test(link[2])) {
            nodes.push(h('a', {
              key, className: 'wa-md-link', href: link[2], target: '_blank', rel: 'noopener noreferrer',
            }, link[1]))
          } else if (link) {
            const openable = Boolean(onOpenFile) && isLocalFileLinkTarget(link[2])
            const props = {
              key, className: cx('wa-md-file', !openable && 'wa-md-file-static'),
              title: link[2],
            }
            if (openable) {
              props.type = 'button'
              props.onClick = () => { void onOpenFile(link[2]) }
            }
            nodes.push(h(openable ? 'button' : 'span', props, link[1]))
          } else {
            nodes.push(token)
          }
        }
        last = match.index + token.length
      }
      if (last < text.length) {
        appendPlainTextWithPaths(nodes, text.slice(last), onOpenFile, `inline-${text.length}-tail`)
      }
      return nodes
    }

    function renderMarkdown(text, onOpenFile) {
      if (!text) return null
      const lines = String(text).replace(/\r\n/g, '\n').split('\n')
      const blocks = []
      let index = 0
      let key = 0
      while (index < lines.length) {
        const line = lines[index]
        if (line.trim().startsWith('```')) {
          index += 1
          const code = []
          while (index < lines.length && !lines[index].trim().startsWith('```')) {
            code.push(lines[index])
            index += 1
          }
          if (index < lines.length) index += 1
          blocks.push(h('pre', { key: `code-${key++}`, className: 'wa-md-code' },
            h('code', null, code.join('\n'))))
          continue
        }
        if (line.trim() === '') {
          index += 1
          continue
        }
        const heading = /^(#{1,4})\s+(.*)$/.exec(line)
        if (heading) {
          blocks.push(h('div', { key: `heading-${key++}`, className: 'wa-md-heading' },
            ...renderInlineMarkdown(heading[2], onOpenFile)))
          index += 1
          continue
        }
        if (/^\s*[-*]\s+/.test(line)) {
          const items = []
          while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
            items.push(lines[index].replace(/^\s*[-*]\s+/, ''))
            index += 1
          }
          blocks.push(h('ul', { key: `ul-${key++}`, className: 'wa-md-list' },
            ...items.map((item, itemIndex) => h('li', { key: itemIndex }, ...renderInlineMarkdown(item, onOpenFile)))))
          continue
        }
        if (/^\s*\d+[.)]\s+/.test(line)) {
          const items = []
          while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
            items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ''))
            index += 1
          }
          blocks.push(h('ol', { key: `ol-${key++}`, className: 'wa-md-list' },
            ...items.map((item, itemIndex) => h('li', { key: itemIndex }, ...renderInlineMarkdown(item, onOpenFile)))))
          continue
        }
        const paragraph = [line]
        index += 1
        while (index < lines.length && lines[index].trim() !== ''
          && !/^(#{1,4})\s+/.test(lines[index])
          && !/^\s*[-*]\s+/.test(lines[index])
          && !/^\s*\d+[.)]\s+/.test(lines[index])
          && !lines[index].trim().startsWith('```')) {
          paragraph.push(lines[index])
          index += 1
        }
        blocks.push(h('p', { key: `p-${key++}`, className: 'wa-md-paragraph' },
          ...renderInlineMarkdown(paragraph.join('\n'), onOpenFile)))
      }
      return h('div', { className: 'wa-md' }, ...blocks)
    }

    function HistoryCitation({t,source,sessionId,count}) {
      const [original,setOriginal]=useState(null)
      const [loading,setLoading]=useState(false)
      const open=async()=>{
        if (loading) return
        if (original) { setOriginal(null); return }
        setLoading(true)
        try {
          const {outcome}=await performAssistantAction('remote-context-history',{
            sessionId,index:count-source.segment,beforeSeq:source.seq+1})
          const row=outcome.entries.find(e=>e.seq===source.seq && e.role===source.role)
          setOriginal(row?.text || t('remote.gap'))
        } catch { setOriginal(t('remote.gap')) }
        finally { setLoading(false) }
      }
      return h('div',{style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},
        ActionButton({small:true,disabled:loading,onClick:open},'#'+source.segment+' · '+source.seq+' '+(source.time?formatChatTime(source.time,t):'')),
        h('p',null,original || source.text))
    }

    function ChatMessage({ t, item, onRetry, retrying, assistantName, onOpenFile, sourceSession, segmentCount }) {
      const time = formatChatTime(item.time, t)
      if (item.kind === 'user') {
        return h('div', { className: 'wa-chat-message wa-chat-message-user' },
          h('div', { className: 'wa-chat-row wa-chat-row-user' },
            h('span', { className: 'wa-sr-only' }, t('chat.speakerUser')),
            h('div', { className: 'wa-chat-bubble wa-chat-bubble-user' }, item.text)),
          sourceSession && item.sources?.length ? h('details',{className:'wa-meta'},h('summary',null,t('remote.sources')),
            item.sources.map(s=>h(HistoryCitation,{key:sourceSession+'-'+s.segment+'-'+s.seq,t,source:s,sessionId:sourceSession,count:segmentCount}))) : null,
          time ? h('div', { className: 'wa-chat-message-meta wa-chat-message-meta-user' }, time) : null)
      }
      if (item.kind === 'assistant') {
        return h('div', { className: 'wa-chat-message wa-chat-message-assistant' },
          h('div', { className: 'wa-chat-row wa-chat-row-assistant' },
            h('div', { className: 'wa-chat-avatar', 'aria-hidden': true }, h(NavSpark, { size: 14 })),
            h('span', { className: 'wa-sr-only' }, t('chat.speakerAssistant')),
            h('div', { className: 'wa-chat-bubble wa-chat-bubble-assistant' },
              h('div', { className: 'wa-chat-assistant-head' },
                h('span', { className: 'wa-chat-author' }, assistantName || t('chat.assistantRole')),
                time ? h('span', { className: 'wa-chat-message-time' }, time) : null),
              item.reasoning ? h('details', { className: 'wa-chat-reasoning' },
                h('summary', null, t('chat.reasoning')),
                h('div', { className: 'wa-chat-reasoning-text' }, item.reasoning)) : null,
              item.text ? renderMarkdown(item.text, onOpenFile) : null,
              item.interrupted ? h('span', { className: 'wa-chat-interrupted' }, t('chat.interrupted')) : null)))
      }
      if (item.kind === 'tool') {
        const statusKey = item.status === 'error' ? 'chat.tool.error'
          : item.status === 'done' ? 'chat.tool.done' : 'chat.tool.running'
        return h('div', { className: 'wa-chat-tool', 'data-status': item.status },
          h('span', { className: 'wa-chat-tool-dot', 'aria-hidden': true }),
          h('span', null, t('chat.toolCall', { name: item.name })),
          h('span', { className: 'wa-tool-state' }, `· ${t(statusKey)}`))
      }
      if (item.kind === 'error') {
        const detail = item.text
          || (item.code === 'INTERRUPTED' ? t('chat.interruptedByProcess') : t('chat.replyFailedNoDetail'))
        return h('div', { className: 'wa-chat-message wa-chat-message-error' },
          h('div', { className: 'wa-chat-error-row', role: 'alert' },
            h('span', { className: 'wa-chat-error-mark', 'aria-hidden': true }, '!'),
            h('div', { className: 'wa-chat-error-body' },
              h('div', { className: 'wa-chat-error-text' }, t('chat.replyFailed', { message: detail }))),
            onRetry ? ActionButton({
              small: true, disabled: Boolean(retrying), onClick: onRetry,
            }, retrying ? t('chat.sending') : t('common.retry')) : null))
      }
      return null
    }

    function ChatTyping({ t, label }) {
      return h('div', { className: 'wa-chat-message wa-chat-message-assistant' },
        h('div', { className: 'wa-chat-row wa-chat-row-assistant', role: 'status', 'aria-live': 'polite' },
          h('div', { className: 'wa-chat-avatar', 'aria-hidden': true }, h(NavSpark, { size: 14 })),
          h('div', { className: 'wa-chat-typing' }, label || t('chat.thinking'))))
    }

    function ChatTrace({ t, tools, waitingName }) {
      const running = tools.filter(tool => tool.status === 'running')
      const errors = tools.filter(tool => tool.status === 'error')
      const lastRunning = running.length > 0 ? running[running.length - 1] : null
      const waiting = typeof waitingName === 'string' && waitingName.length > 0
      const lastTime = tools.length > 0 ? formatChatTime(tools[tools.length - 1].time, t) : ''
      const summary = waiting
        ? t('chat.traceWaiting', { name: waitingName })
        : lastRunning ? t('chat.traceRunning', { name: lastRunning.name })
          : t('chat.traceDone', { count: tools.length })
      return h('details', {
        className: 'wa-chat-trace',
        'data-running': running.length > 0 && !waiting ? 'true' : 'false',
        'data-waiting': waiting ? 'true' : 'false',
        'data-error': errors.length > 0 && running.length === 0 && !waiting ? 'true' : 'false',
      },
      h('summary', null,
        h('span', { className: 'wa-chat-trace-dot', 'aria-hidden': true }),
        h('span', { className: 'wa-chat-trace-summary' }, summary,
          errors.length > 0 ? ` · ${t('chat.traceFailed', { count: errors.length })}` : ''),
        lastTime ? h('span', { className: 'wa-chat-trace-time' }, lastTime) : null),
      h('div', { className: 'wa-chat-trace-body', role: 'group', 'aria-label': t('chat.traceMeta') },
        tools.map(tool => {
          const waitingTool = waiting && tool === lastRunning
          const statusKey = waitingTool ? 'chat.tool.waiting'
            : tool.status === 'error' ? 'chat.tool.error'
              : tool.status === 'done' ? 'chat.tool.done' : 'chat.tool.running'
          return h('div', {
            key: tool.id, className: 'wa-chat-trace-item', 'data-status': tool.status,
            'data-waiting': waitingTool ? 'true' : 'false',
          },
            h('span', { className: 'wa-chat-trace-item-dot', 'aria-hidden': true }),
            h('span', { className: 'wa-chat-trace-item-name' }, t('chat.toolCall', { name: tool.name })),
            h('span', { className: 'wa-tool-state' }, `· ${t(statusKey)}`),
            tool.time ? h('span', { className: 'wa-chat-trace-item-time' }, formatChatTime(tool.time, t)) : null)
        })))
    }
