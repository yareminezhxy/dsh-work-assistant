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
