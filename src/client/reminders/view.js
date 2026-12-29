    function RemindersTab({ t, state, busy, runAction, prefill }) {
      const [open, setOpen] = useState(Boolean(prefill))
      const [composerKey, setComposerKey] = useState(0)
      const reminders = state.reminders
      const items = reminders.items || []
      const deleteReminder = (reminder) => {
        if (busy !== '') return
        if (!window.confirm(t('confirm.deleteReminder'))) return
        void runAction(`reminder-${reminder.id}`, 'delete-reminder', { id: reminder.id }, t('reminder.deleted'))
      }
      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' },
          h('div', null,
            h('h2', null, t('home.reminders')),
            h('p', null, t('home.reminderHint'))),
          ActionButton({
            variant: 'primary',
            onClick: () => {
              if (open) setOpen(false)
              else {
                setComposerKey(value => value + 1)
                setOpen(true)
              }
            },
          }, open ? t('common.cancel') : `+ ${t('home.addReminder')}`)),
        open ? h(ReminderComposer, {
          key: composerKey, t, busy, runAction, prefill: prefill || null,
          onClose: () => setOpen(false),
        }) : null,
        !reminders.available
          ? h('p', { className: 'wa-muted' }, t('home.remindersUnavailable'))
          : items.length === 0
            ? h('div', { className: 'wa-empty wa-empty-compact' }, t('home.remindersEmpty'))
            : h('ul', { className: 'wa-reminder-list' }, items.map(reminder => h('li', {
              key: reminder.id, className: 'wa-reminder-row',
            },
            h('div', { className: 'wa-reminder-main' },
              h('span', { className: 'wa-reminder-title' }, reminder.title),
              h('span', { className: 'wa-meta' }, t('home.reminderMeta', {
                date: formatDateTime(reminder.scheduledAt, t),
                repeat: repeatLabel(reminder.kind, t),
              }))),
            ActionButton({
              small: true, variant: 'ghost', disabled: busy !== '',
              'aria-label': `${t('memory.delete')}: ${reminder.title}`,
              onClick: () => deleteReminder(reminder),
            }, t('memory.delete'))))))
    }
