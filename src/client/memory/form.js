    function MemoryForm({ t, initial, busy, onSave, onCancel, privateLibrary, tags, defaultCategory }) {
      const [tagText, setTagText] = useState((tags || []).join(' '))
      const [local, setLocal] = useState(false)
      const formId = useId()
      const headingId = `${formId}-heading`
      const [scope, setScope] = useState(initial ? initial.scope : 'long')
      const [category, setCategory] = useState(initial ? initial.category : defaultCategory || 'preference')
      const [content, setContent] = useState(initial ? initial.content : '')
      const [importance, setImportance] = useState(String(initial ? initial.importance : 3))
      const [expiry, setExpiry] = useState(initial && initial.expiresAt ? isoToDateInput(initial.expiresAt) : '')
      const [localError, setLocalError] = useState('')
      const isBusy = !!busy

      const submit = async (event) => {
        event.preventDefault()
        if (isBusy) return
        if (content.trim().length === 0) {
          setLocalError(t('memory.form.required'))
          return
        }
        if (scope === 'long' && content.trim().length < 2) {
          setLocalError(t('memory.form.minLength'))
          return
        }
        setLocalError('')
        const payload = {
          scope, category, tags:tagText, content: content.trim(), importance: Number(importance),
        }
        if (scope === 'short') {
          if (expiry) {
            const expiresAt = new Date(`${expiry}T23:59:59`)
            if (Number.isNaN(expiresAt.getTime())) {
              setLocalError(t('memory.form.expiryInvalid'))
              return
            }
            payload.expiresAt = expiresAt.toISOString()
          } else {
            payload.expiresAt = null
          }
        } else if (initial) {
          payload.expiresAt = null
        }
        if (initial) payload.id = initial.id
        else payload.local = local || privateLibrary
        await onSave(initial ? 'update-memory' : 'add-memory', payload, initial ? t('memory.updated') : t('memory.saved'))
      }

      return h('section', {
        className: 'wa-form-card', 'aria-labelledby': headingId,
        onKeyDown: (event) => {
          if (event.key === 'Escape' && !isBusy) {
            event.stopPropagation()
            onCancel()
          }
        },
      },
      h('div', { className: 'wa-form-head' },
        h('div', null,
          h('span', { className: 'wa-kicker' }, t('memory.heading')),
          h('h3', { id: headingId }, initial ? t('memory.form.editTitle') : t('memory.form.addTitle'))),
        h('button', {
          type: 'button', className: 'wa-row-x wa-row-x-large',
          'aria-label': t('common.close'), onClick: onCancel, disabled: isBusy,
        }, '×')),
      h('form', { onSubmit: submit },
        h('p', { className: 'wa-hint wa-form-hint' }, t('memory.form.hint')),
        !initial && !privateLibrary && h('label', {className:'wa-meta'},
          h('input',{type:'checkbox',checked:local,onChange:e=>setLocal(e.target.checked)}),' 仅保存在本机，不同步至 Gitee'),
        h('div', { className: 'wa-form-grid' },
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-scope` }, t('memory.form.scope')),
            h('select', {
              id: `${formId}-scope`, className: 'wa-select', value: scope,
              onChange: event => setScope(event.target.value),
            },
            h('option', { value: 'long' }, t('memory.scope.long')),
            h('option', { value: 'short' }, t('memory.scope.short')))),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-category` }, t('memory.form.category')),
            h('select', {
              id: `${formId}-category`, className: 'wa-select', value: category,
              onChange: event => setCategory(event.target.value),
            }, MEMORY_CATEGORIES.map(id => h('option', { key: id, value: id }, t(`cat.${id}`))))),
          h('div', { className: 'wa-field wa-field-wide' },
            h('label',null,'自定义标签',h('input',{className:'wa-input',placeholder:'如 架构 订单服务，空格或逗号分隔，最多 8 个',value:tagText,onChange:e=>setTagText(e.target.value)})),
            h('label', { htmlFor: `${formId}-content` }, t('memory.form.content')),
            h('textarea', {
              id: `${formId}-content`, className: 'wa-textarea', rows: 3,
              value: content, onChange: event => setContent(event.target.value),
              placeholder: t('memory.form.contentPlaceholder'), maxLength: 280,
              required: true, autoFocus: true,
            })),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-importance` }, t('memory.form.importance')),
            h('select', {
              id: `${formId}-importance`, className: 'wa-select', value: importance,
              onChange: event => setImportance(event.target.value),
            }, [1, 2, 3, 4, 5].map(n => h('option', { key: n, value: String(n) }, `${n} / 5`)))),
          scope === 'short' ? h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-expiry` }, t('memory.form.expiry')),
            h('input', {
              id: `${formId}-expiry`, className: 'wa-input', type: 'date', value: expiry,
              onChange: event => setExpiry(event.target.value),
            })) : null),
        localError ? h('p', { className: 'wa-inline-error', role: 'alert' }, localError) : null,
        h('div', { className: 'wa-form-foot' },
          h('div', { className: 'wa-form-actions' },
            ActionButton({ onClick: onCancel, disabled: isBusy }, t('common.cancel')),
            ActionButton({ variant: 'primary', type: 'submit', disabled: isBusy },
              isBusy ? t('common.saving') : t('memory.form.save'))))))
    }
