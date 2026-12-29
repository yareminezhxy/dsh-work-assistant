    function ChatApprovalCard({ t, approval, reason, detail, busy, onAnswer }) {
      const disabled = Boolean(busy) || approval.answerable === false
      const toolName = approval.toolName || 'tool'
      return h('div', { className: 'wa-chat-approval-wrap' },
        h('div', {
          className: 'wa-chat-approval', role: 'group', 'aria-label': t('chat.approvalWaiting'),
        },
        h('div', { className: 'wa-chat-approval-eyebrow' },
          h('span', { className: 'wa-chat-approval-dot', 'aria-hidden': true }),
          h('span', null, t('chat.approvalWaiting')),
          h('span', { className: 'wa-chat-approval-tool' }, t('chat.approvalTool', { tool: toolName }))),
        h('div', { className: 'wa-chat-approval-title' }, t('chat.approvalTitle', { tool: toolName })),
        h('p', { className: 'wa-chat-approval-reason' }, reason || t('chat.approvalReasonMissing')),
        detail ? h('div', { className: 'wa-chat-approval-detail-wrap' },
          h('div', { className: 'wa-chat-approval-detail-label' }, t('chat.approvalDetail')),
          h('pre', { className: 'wa-chat-approval-detail' }, detail)) : null,
        h('div', { className: 'wa-chat-approval-actions' },
          ActionButton({
            small: true, disabled, onClick: () => { void onAnswer('rejected') },
          }, t('chat.approvalReject')),
          ActionButton({
            small: true, variant: 'primary', disabled, onClick: () => { void onAnswer('allowed-once') },
          }, busy ? t('chat.approvalResolving') : t('chat.approvalAllow')))))
    }

    function ChatFileOpenCard({ t, path, busy, onConfirm, onPreview, onCancel }) {
      return h('div', { className: 'wa-chat-approval-wrap' },
        h('div', {
          className: 'wa-chat-approval wa-chat-file-open', role: 'group',
          'aria-label': t('chat.fileOpenConfirmTitle'),
        },
        h('div', { className: 'wa-chat-approval-eyebrow' },
          h('span', { className: 'wa-chat-approval-dot', 'aria-hidden': true }),
          h('span', null, t('chat.fileOpenEyebrow'))),
        h('div', { className: 'wa-chat-approval-title' }, t('chat.fileOpenConfirmTitle')),
        h('p', { className: 'wa-chat-approval-reason' }, t('chat.fileOpenConfirmHint')),
        h('pre', { className: 'wa-chat-approval-detail' }, path),
        h('div', { className: 'wa-chat-approval-actions' },
          ActionButton({
            small: true, disabled: Boolean(busy), onClick: onCancel,
          }, t('chat.fileOpenCancel')),
          ActionButton({
            small: true, disabled: Boolean(busy),
            onClick: () => { void onPreview() },
          }, t('chat.previewFile')),
          ActionButton({
            small: true, variant: 'primary', disabled: Boolean(busy),
            onClick: () => { void onConfirm() },
          }, busy ? t('chat.approvalResolving') : t('chat.fileOpenConfirm')))))
    }

    function FilePreviewDialog({ t, preview, onClose, onOpenInApp }) {
      useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [onClose])
      return h('div', {
        className: 'wa-file-preview-backdrop', role: 'dialog', 'aria-modal': 'true',
        'aria-label': t('chat.previewTitle'),
        onMouseDown: event => { if (event.target === event.currentTarget) onClose() },
      },
      h('div', { className: 'wa-file-preview' },
        h('div', { className: 'wa-file-preview-head' },
          h('div', { className: 'wa-file-preview-heading' },
            h('div', { className: 'wa-eyebrow' }, t('chat.previewTitle')),
            h('div', { className: 'wa-file-preview-name' }, preview.name || preview.path)),
          ActionButton({
            small: true, variant: 'ghost', 'aria-label': t('common.close'), onClick: onClose,
          }, '×')),
        h('p', { className: 'wa-file-preview-path' }, preview.path),
        preview.status === 'loading'
          ? h('div', { className: 'wa-loading' },
            h('span', { className: 'wa-spinner', 'aria-hidden': true }),
            h('span', null, t('chat.previewLoading')))
          : preview.status === 'error'
            ? h('div', { className: 'wa-file-preview-error', role: 'alert' },
              preview.message || t('chat.previewFailed'))
            : h('div', { className: 'wa-file-preview-body' },
              preview.truncated ? h('p', { className: 'wa-meta' }, t('chat.previewTruncated')) : null,
              h('pre', { className: 'wa-file-preview-content', tabIndex: 0 },
                preview.text && preview.text.length > 0 ? preview.text : t('chat.previewEmpty'))),
        h('div', { className: 'wa-file-preview-actions' },
          ActionButton({ small: true, onClick: onClose }, t('common.close')),
          ActionButton({
            small: true, variant: 'primary', disabled: preview.status === 'loading', onClick: onOpenInApp,
          }, t('chat.previewOpenInApp')))))
    }

    function ChatQuestionCard({ t, pending, busy, onSubmit, onOpenFile }) {
      const questions = Array.isArray(pending.questions) ? pending.questions : []
      const [selections, setSelections] = useState({})
      const currentFor = stateId => selections[stateId] || { selected: [], custom: '' }
      const toggleOption = (question, stateId, label) => {
        setSelections(previous => {
          const current = previous[stateId] || { selected: [], custom: '' }
          if (question.multiSelect) {
            const selected = current.selected.includes(label)
              ? current.selected.filter(value => value !== label)
              : [...current.selected, label]
            return { ...previous, [stateId]: { ...current, selected } }
          }
          return {
            ...previous,
            [stateId]: {
              ...current, custom: '',
              selected: current.selected.includes(label) ? [] : [label],
            },
          }
        })
      }
      const setCustom = (question, stateId, value) => {
        setSelections(previous => {
          const current = previous[stateId] || { selected: [], custom: '' }
          return {
            ...previous,
            [stateId]: {
              selected: question.multiSelect ? current.selected : [],
              custom: value,
            },
          }
        })
      }
      const answers = buildQuestionAnswerItems(questions, selections)
      const hasAnswer = answers.some(answer => answer.selected.length > 0
        || (typeof answer.custom === 'string' && answer.custom.length > 0))
      const submit = () => {
        if (busy) return
        onSubmit({ answers })
      }
      const disabled = Boolean(busy)
      return h('div', { className: 'wa-chat-approval-wrap' },
        h('div', {
          className: 'wa-chat-approval wa-chat-question-card', role: 'group',
          'aria-label': t('chat.questionTitle'),
        },
        h('div', { className: 'wa-chat-approval-eyebrow' },
          h('span', { className: 'wa-chat-approval-dot', 'aria-hidden': true }),
          h('span', null, t('chat.questionTitle'))),
        questions.map((question, index) => {
          const stateId = typeof question.id === 'string' ? question.id : `question-${index}`
          const current = currentFor(stateId)
          const options = Array.isArray(question.options) ? question.options : []
          const multiple = question.multiSelect === true
          return h('div', { key: stateId, className: 'wa-chat-question' },
            question.header ? h('div', { className: 'wa-chat-question-header' }, question.header) : null,
            h('div', { className: 'wa-chat-question-title' }, question.question),
            question.detail ? h('div', { className: 'wa-chat-question-detail' },
              renderMarkdown(question.detail, onOpenFile)) : null,
            options.length > 0 ? h('div', {
              className: 'wa-chat-question-options',
              role: multiple ? 'group' : 'radiogroup',
              'aria-label': typeof question.question === 'string' ? question.question : undefined,
            }, options.map((option, optionIndex) => {
              const label = option && typeof option.label === 'string' ? option.label : ''
              if (label.length === 0) return null
              const checked = current.selected.includes(label)
              return h('label', {
                key: `${stateId}-${optionIndex}`,
                className: cx('wa-chat-question-option', checked && 'wa-chat-question-option-selected'),
              },
              h('input', {
                type: multiple ? 'checkbox' : 'radio',
                name: multiple ? undefined : `wa-question-${pending.key || stateId}-${stateId}`,
                value: label, checked, disabled,
                onChange: () => toggleOption(question, stateId, label),
              }),
              h('span', { className: 'wa-chat-question-option-copy' },
                h('span', { className: 'wa-chat-question-option-label' }, label),
                option.description ? h('span', { className: 'wa-chat-question-option-desc' }, option.description) : null))
            })) : null,
            pending.kind === 'plan-review' ? null : h('input', {
              type: 'text', className: 'wa-chat-question-custom', value: current.custom, disabled,
              placeholder: t('chat.questionCustom'), 'aria-label': t('chat.questionCustom'),
              onChange: event => setCustom(question, stateId, event.target.value),
            }))
        }),
        h('div', { className: 'wa-chat-approval-actions' },
          ActionButton({ small: true, variant: 'primary', disabled, onClick: submit },
            busy ? t('chat.approvalResolving') : hasAnswer ? t('chat.questionSubmit') : t('chat.questionSkip')))))
    }

    function ChatHistory({
      t, conversations, activeId, onSelect, onNew, onRemove, open, onClose,
      sessionList, pendingInteractions,
    }) {
      return h(React.Fragment, null,
        open ? h('button', {
          type: 'button', className: 'wa-chat-history-scrim',
          'aria-label': t('common.close'), tabIndex: -1, onClick: onClose,
        }) : null,
        h('aside', {
          id: 'wa-chat-history',
          className: cx('wa-chat-history', open && 'wa-chat-history-open'),
          'aria-label': t('chat.history'),
        },
          h('div', { className: 'wa-chat-history-head' },
            h('div', { className: 'wa-chat-brand' },
              h('span', { className: 'wa-chat-brand-mark', 'aria-hidden': true }, h(NavSpark, { size: 16 })),
              h('span', null, t('title'))),
            ActionButton({ variant: 'primary', onClick: onNew }, `+ ${t('chat.new')}`)),
          h('div', { className: 'wa-chat-history-list', role: 'list', 'aria-label': t('chat.history') },
            conversations.length === 0
              ? h('p', { className: 'wa-chat-history-empty' }, t('chat.historyEmpty'))
              : conversations.map(conversation => {
                const summary = sessionList && sessionList.byId ? sessionList.byId[conversation.id] : undefined
                const running = Boolean(summary && summary.running)
                const pending = Boolean(pendingInteractions && typeof pendingInteractions.has === 'function'
                  && pendingInteractions.has(conversation.id))
                return h('div', {
                  key: conversation.id, role: 'listitem',
                  className: cx('wa-chat-history-row', conversation.id === activeId && 'wa-chat-history-selected'),
                },
                h('button', {
                  type: 'button', className: 'wa-chat-history-item',
                  'aria-current': conversation.id === activeId ? 'true' : undefined,
                  onClick: () => onSelect(conversation.id),
                },
                h('span', { className: 'wa-chat-history-title' }, conversation.title || t('chat.untitled')),
                h('span', { className: 'wa-chat-history-meta' },
                  h('span', { className: 'wa-chat-history-time' }, formatChatTime(conversation.updatedAt, t)),
                  running ? h('span', {
                    className: 'wa-chat-history-badge', 'data-kind': 'running',
                  }, t('chat.historyRunning')) : null,
                  pending ? h('span', {
                    className: 'wa-chat-history-badge', 'data-kind': 'pending',
                  }, t('chat.historyPending')) : null)),
                h('button', {
                  type: 'button', className: 'wa-chat-history-remove', title: t('chat.remove'),
                  'aria-label': `${t('chat.remove')}: ${conversation.title || t('chat.untitled')}`,
                  onClick: () => onRemove(conversation),
                }, '×'))
              })),
          h('div', { className: 'wa-chat-history-foot' },
            h('span', { className: 'wa-meta' }, t('chat.localNote'))))
      )
    }
