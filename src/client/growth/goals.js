    function GrowthTab({ t, state, busy, runAction, onReviewReminder }) {
      const [form, setForm] = useState(null)
      const [checkinId, setCheckinId] = useState(null)
      const summary = state.summary
      const goals = state.goals.toSorted((left, right) => {
        const rank = { active: 0, paused: 1, completed: 2 }
        return rank[left.status] - rank[right.status] || Date.parse(right.updatedAt) - Date.parse(left.updatedAt)
      })
      const checkinGoal = checkinId ? state.goals.find(goal => goal.id === checkinId) : undefined

      const saveGoal = async (action, payload, successText) => {
        const ok = await runAction('goal-form', action, payload, successText)
        if (ok) setForm(null)
        return ok
      }
      const saveCheckin = async (goal, payload) => {
        const successText = payload.progress === 100 ? t('growth.completedByCheckIn') : t('growth.checked')
        const ok = await runAction('checkin-form', 'check-in-goal', { id: goal.id, ...payload }, successText)
        if (ok) setCheckinId(null)
        return ok
      }
      const deleteGoal = (goal) => {
        if (busy !== '') return
        if (!window.confirm(t('confirm.deleteGoal'))) return
        void runAction(`goal-${goal.id}`, 'delete-goal', { id: goal.id }, t('growth.deleted'))
      }

      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' },
          h('div', null,
            h('h2', null, t('growth.heading')),
            h('p', null, t('growth.intro'))),
          ActionButton({
            variant: 'primary',
            onClick: () => {
              setCheckinId(null)
              setForm(form && form.mode === 'add' ? null : { mode: 'add' })
            },
          }, `+ ${t('growth.add')}`)),
        h('div', { className: 'wa-stat-grid' },
          statTile(summary.activeGoals, t('growth.metric.active')),
          statTile(summary.completedGoals, t('growth.metric.completed')),
          statTile(summary.checkInsLast7Days, t('growth.metric.checkins')),
          statTile(`${summary.averageProgress}%`, t('growth.metric.average'))),
        form !== null ? h(GoalForm, {
          key: form.mode === 'edit' ? form.goal.id : 'new',
          t, initial: form.mode === 'edit' ? form.goal : null, busy,
          onSave: saveGoal, onCancel: () => setForm(null),
        }) : null,
        checkinGoal ? h(CheckInForm, {
          key: checkinGoal.id, t, goal: checkinGoal, busy,
          onSave: payload => saveCheckin(checkinGoal, payload),
          onCancel: () => setCheckinId(null),
        }) : null,
        goals.length === 0
          ? h('div', { className: 'wa-empty wa-empty-tall' },
            h('p', { className: 'wa-empty-title' }, t('growth.emptyTitle')),
            h('p', { className: 'wa-muted' }, t('growth.emptyDesc')),
            ActionButton({
              variant: 'primary',
              onClick: () => setForm({ mode: 'add' }),
            }, t('growth.add')))
          : h('div', { className: 'wa-list' }, goals.map(goal => {
            const last = goal.checkIns.at(-1)
            return h('article', { key: goal.id, className: 'wa-item wa-goal-card' },
              h('div', { className: 'wa-item-top' },
                h('div', { className: 'wa-tag-row' },
                  h('span', { className: 'wa-badge wa-badge-accent' }, t(`cat.${goal.category}`)),
                  h('span', {
                    className: cx(
                      'wa-badge',
                      goal.status === 'active' && 'wa-badge-warm',
                      goal.status === 'completed' && 'wa-badge-success',
                      goal.status === 'paused' && 'wa-badge-muted',
                    ),
                  }, t(`growth.status.${goal.status}`))),
                h('span', { className: 'wa-importance' }, t('growth.progress', { n: goal.progress }))),
              h('h3', { className: 'wa-goal-title' }, goal.title),
              h('p', { className: 'wa-goal-target' }, t('growth.target', { target: goal.target })),
              goal.why ? h('p', { className: 'wa-meta' }, t('growth.why', { why: goal.why })) : null,
              ProgressBar({ value: goal.progress, label: t('growth.progress', { n: goal.progress }) }),
              h('div', { className: 'wa-item-meta' },
                h('span', null, t('growth.checkins', { n: goal.checkIns.length })),
                last ? h('span', null, `· ${t('growth.lastCheckIn', { date: formatShortDate(last.at, t) })}`) : null),
              goal.checkIns.length > 0 ? h('details', { className: 'wa-checkin-history' },
                h('summary', null, t('growth.viewCheckins', { n: goal.checkIns.length })),
                h('ul', { className: 'wa-checkin-list' },
                  goal.checkIns.toReversed().map(item => h('li', { key: item.id },
                    h('span', { className: 'wa-checkin-date' }, formatShortDate(item.at, t)),
                    item.note ? h('span', { className: 'wa-checkin-note' }, item.note) : null,
                    item.minutes ? h('span', { className: 'wa-meta' }, t('growth.minutes', { n: item.minutes })) : null)))) : null,
              h('div', { className: 'wa-item-actions' },
                goal.status !== 'completed' ? ActionButton({
                  small: true, variant: 'primary', disabled: busy !== '',
                  onClick: () => {
                    setForm(null)
                    setCheckinId(goal.id)
                  },
                }, t('growth.checkin')) : null,
                goal.status === 'active' ? ActionButton({
                  small: true, disabled: busy !== '',
                  onClick: () => onReviewReminder(goal),
                }, t('growth.reminder')) : null,
                ActionButton({
                  small: true, disabled: busy !== '',
                  onClick: () => {
                    setCheckinId(null)
                    setForm({ mode: 'edit', goal })
                  },
                }, t('growth.edit')),
                ActionButton({
                  small: true, variant: 'danger', disabled: busy !== '',
                  onClick: () => deleteGoal(goal),
                }, t('growth.delete'))))
          })))
    }

    function statTile(value, label) {
      return h('div', { className: 'wa-stat wa-stat-passive' },
        h('span', { className: 'wa-stat-value' }, String(value)),
        h('span', { className: 'wa-stat-label' }, label))
    }

    function GoalForm({ t, initial, busy, onSave, onCancel }) {
      const formId = useId()
      const headingId = `${formId}-heading`
      const [title, setTitle] = useState(initial ? initial.title : '')
      const [category, setCategory] = useState(initial ? initial.category : 'tech')
      const [target, setTarget] = useState(initial ? initial.target : '')
      const [why, setWhy] = useState(initial ? initial.why : '')
      const [progress, setProgress] = useState(initial ? initial.progress : 0)
      const [status, setStatus] = useState(initial ? initial.status : 'active')
      const [localError, setLocalError] = useState('')
      const isBusy = busy === 'goal-form'

      const submit = async (event) => {
        event.preventDefault()
        if (isBusy) return
        if (title.trim().length < 2 || target.trim().length < 2) {
          setLocalError(t('growth.form.required'))
          return
        }
        setLocalError('')
        const payload = {
          title: title.trim(), category, target: target.trim(), why: why.trim(),
          progress: Number(progress),
          ...(initial ? { status } : {}),
        }
        if (initial) payload.id = initial.id
        await onSave(initial ? 'update-goal' : 'add-goal', payload, initial ? t('growth.updated') : t('growth.added'))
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
          h('span', { className: 'wa-kicker' }, t('growth.heading')),
          h('h3', { id: headingId }, initial ? t('growth.form.editTitle') : t('growth.form.addTitle'))),
        h('button', {
          type: 'button', className: 'wa-row-x wa-row-x-large',
          'aria-label': t('common.close'), onClick: onCancel, disabled: isBusy,
        }, '×')),
      h('form', { onSubmit: submit },
        h('div', { className: 'wa-form-grid' },
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-title` }, t('growth.form.title')),
            h('input', {
              id: `${formId}-title`, className: 'wa-input', type: 'text', value: title,
              onChange: event => setTitle(event.target.value),
              placeholder: t('growth.form.titlePlaceholder'), maxLength: 80, required: true, autoFocus: true,
            })),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-category` }, t('growth.form.category')),
            h('select', {
              id: `${formId}-category`, className: 'wa-select', value: category,
              onChange: event => setCategory(event.target.value),
            }, GOAL_CATEGORIES.map(id => h('option', { key: id, value: id }, t(`cat.${id}`))))),
          h('div', { className: 'wa-field wa-field-wide' },
            h('label', { htmlFor: `${formId}-target` }, t('growth.form.target')),
            h('textarea', {
              id: `${formId}-target`, className: 'wa-textarea', rows: 2, value: target,
              onChange: event => setTarget(event.target.value),
              placeholder: t('growth.form.targetPlaceholder'), maxLength: 300, required: true,
            })),
          h('div', { className: 'wa-field wa-field-wide' },
            h('label', { htmlFor: `${formId}-why` }, t('growth.form.why')),
            h('textarea', {
              id: `${formId}-why`, className: 'wa-textarea', rows: 2, value: why,
              onChange: event => setWhy(event.target.value),
              placeholder: t('growth.form.whyPlaceholder'), maxLength: 300,
            })),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-progress` }, t('growth.form.progress', { n: progress })),
            h('input', {
              id: `${formId}-progress`, className: 'wa-range', type: 'range', min: 0, max: 100, step: 1,
              value: progress, onChange: event => setProgress(Number(event.target.value)),
            })),
          initial ? h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-status` }, t('growth.form.status')),
            h('select', {
              id: `${formId}-status`, className: 'wa-select', value: status,
              onChange: event => {
                setStatus(event.target.value)
                if (event.target.value === 'completed') setProgress(100)
              },
            }, GOAL_STATUSES.map(value => h('option', { key: value, value }, t(`growth.status.${value}`))))) : null),
        localError ? h('p', { className: 'wa-inline-error', role: 'alert' }, localError) : null,
        h('div', { className: 'wa-form-foot' },
          h('span', null),
          h('div', { className: 'wa-form-actions' },
            ActionButton({ onClick: onCancel, disabled: isBusy }, t('common.cancel')),
            ActionButton({ variant: 'primary', type: 'submit', disabled: isBusy },
              isBusy ? t('common.saving') : t('growth.form.save'))))))
    }

    function CheckInForm({ t, goal, busy, onSave, onCancel }) {
      const formId = useId()
      const headingId = `${formId}-heading`
      const [progress, setProgress] = useState(goal.progress)
      const [note, setNote] = useState('')
      const [minutes, setMinutes] = useState('')
      const [localError, setLocalError] = useState('')
      const isBusy = busy === 'checkin-form'

      const submit = async (event) => {
        event.preventDefault()
        if (isBusy) return
        let parsedMinutes
        if (minutes.trim().length > 0) {
          parsedMinutes = Number(minutes)
          if (!Number.isInteger(parsedMinutes) || parsedMinutes < 1 || parsedMinutes > 1440) {
            setLocalError(t('checkin.invalidMinutes'))
            return
          }
        }
        setLocalError('')
        await onSave({
          note: note.trim(), progress: Number(progress),
          ...(parsedMinutes === undefined ? {} : { minutes: parsedMinutes }),
        })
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
          h('span', { className: 'wa-kicker' }, t('growth.checkin')),
          h('h3', { id: headingId }, t('checkin.title', { title: goal.title }))),
        h('button', {
          type: 'button', className: 'wa-row-x wa-row-x-large',
          'aria-label': t('common.close'), onClick: onCancel, disabled: isBusy,
        }, '×')),
      h('form', { onSubmit: submit },
        h('div', { className: 'wa-form-grid' },
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-progress` }, t('checkin.progress', { n: progress })),
            h('input', {
              id: `${formId}-progress`, className: 'wa-range', type: 'range', min: 0, max: 100, step: 1,
              value: progress, onChange: event => setProgress(Number(event.target.value)),
            })),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: `${formId}-minutes` }, t('checkin.minutes')),
            h('input', {
              id: `${formId}-minutes`, className: 'wa-input', type: 'number', min: 1, max: 1440,
              value: minutes, onChange: event => setMinutes(event.target.value), placeholder: '30',
            })),
          h('div', { className: 'wa-field wa-field-wide' },
            h('label', { htmlFor: `${formId}-note` }, t('checkin.note')),
            h('textarea', {
              id: `${formId}-note`, className: 'wa-textarea', rows: 3, value: note,
              onChange: event => setNote(event.target.value),
              placeholder: t('checkin.notePlaceholder'), maxLength: 300, autoFocus: true,
            }))),
        localError ? h('p', { className: 'wa-inline-error', role: 'alert' }, localError) : null,
        h('div', { className: 'wa-form-foot' },
          h('span', null),
          h('div', { className: 'wa-form-actions' },
            ActionButton({ onClick: onCancel, disabled: isBusy }, t('common.cancel')),
            ActionButton({ variant: 'primary', type: 'submit', disabled: isBusy },
              isBusy ? t('common.saving') : t('checkin.save'))))))
    }
