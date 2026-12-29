    function draftFromProfile(profile) {
      return {
        assistantName: profile.assistantName || '',
        userName: profile.userName || '',
        role: profile.role || '',
        tone: profile.tone || '',
        replyStyle: profile.replyStyle || '',
        principles: profile.principles || '',
        preset: profile.preset || 'custom',
      }
    }

    function SettingsTab({ t, state, busy, runAction }) {
      const profile = state.profile
      const [draft, setDraft] = useState(() => draftFromProfile(profile))

      useEffect(() => {
        setDraft(draftFromProfile(profile))
      }, [profile.updatedAt])

      const dirty = PROFILE_FIELDS.some(field => draft[field].trim() !== (profile[field] || '').trim())
        || draft.preset !== profile.preset
      const isBusy = busy === 'profile'
      const limits = {
        assistantName: 40, userName: 40, role: 160, tone: 160, replyStyle: 200, principles: 800,
      }

      const editField = (field, value) => {
        setDraft(previous => ({
          ...previous,
          [field]: value,
          ...(field === 'assistantName' || field === 'userName' ? {} : { preset: 'custom' }),
        }))
      }

      const applyPreset = (preset) => {
        setDraft(previous => ({
          ...previous,
          role: t(preset.role),
          tone: t(preset.tone),
          replyStyle: t(preset.replyStyle),
          principles: t(preset.principles),
          preset: preset.id,
        }))
      }

      const save = async (event) => {
        event.preventDefault()
        if (isBusy) return
        const payload = {}
        for (const field of PROFILE_FIELDS) payload[field] = draft[field].trim()
        payload.preset = draft.preset
        await runAction('profile', 'update-profile', payload, t('settings.saved'))
      }

      const currentPresetName = draft.preset === 'custom'
        ? t('settings.custom')
        : t(`preset.${draft.preset}.name`)
      const userGreeting = draft.userName.trim().length > 0
        ? t('settings.previewUser', { name: draft.userName.trim() })
        : ''
      const previewText = t('settings.previewText', {
        userGreeting,
        name: draft.assistantName.trim() || '…',
        role: draft.role.trim() || '…',
        tone: draft.tone.trim() || '…',
        style: draft.replyStyle.trim() || '…',
      })

      const fieldConfig = [
        { key: 'assistantName', rows: 1 },
        { key: 'userName', rows: 1 },
        { key: 'role', rows: 1 },
        { key: 'tone', rows: 1 },
        { key: 'replyStyle', rows: 1 },
        { key: 'principles', rows: 3 },
      ]

      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' },
          h('div', null,
            h('h2', null, t('settings.heading')),
            h('p', null, t('settings.intro')))),
        h('section', { className: 'wa-card' },
          h('div', { className: 'wa-card-head' },
            h('h3', { className: 'wa-card-title' }, t('settings.preset')),
            h('span', { className: 'wa-meta' }, draft.preset === 'custom' ? t('settings.custom') : currentPresetName)),
          h('div', { className: 'wa-preset-grid' }, PRESETS.map(preset => h('button', {
            key: preset.id,
            type: 'button',
            className: 'wa-preset',
            'aria-pressed': draft.preset === preset.id,
            disabled: isBusy,
            onClick: () => applyPreset(preset),
          },
          h('h4', null, t(`preset.${preset.id}.name`)),
          h('p', null, t(`preset.${preset.id}.desc`)))))),
        h('form', { className: 'wa-card', onSubmit: save },
          h('div', { className: 'wa-card-head' },
            h('h3', { className: 'wa-card-title' }, t('settings.heading')),
            h('span', { className: dirty ? 'wa-unsaved' : 'wa-meta' }, dirty ? t('settings.unsaved') : t('settings.noChanges'))),
          h('div', { className: 'wa-form-grid' },
            fieldConfig.map(({ key, rows }) => {
              const id = `wa-profile-${key}`
              const label = t(`settings.fields.${key}`)
              const placeholder = t(`settings.placeholders.${key}`)
              return h('div', {
                key,
                className: cx('wa-field', key === 'principles' && 'wa-field-wide'),
              },
              h('label', { htmlFor: id }, label),
              rows === 1
                ? h('input', {
                  id, className: 'wa-input', type: 'text', value: draft[key],
                  placeholder, maxLength: limits[key],
                  onChange: event => editField(key, event.target.value),
                })
                : h('textarea', {
                  id, className: 'wa-textarea', rows, value: draft[key],
                  placeholder, maxLength: limits[key],
                  onChange: event => editField(key, event.target.value),
                }))
            })),
          h('div', { className: 'wa-preview' },
            h('div', { className: 'wa-preview-avatar', 'aria-hidden': true }, (draft.assistantName.trim() || '助').slice(0, 1)),
            h('div', { className: 'wa-preview-copy' },
              h('div', { className: 'wa-preview-label' }, t('settings.previewTitle')),
              h('p', null, previewText))),
          h('div', { className: 'wa-form-foot' },
            h('span', { className: 'wa-meta' }, dirty ? t('settings.unsaved') : t('settings.noChanges')),
            h('div', { className: 'wa-form-actions' },
              ActionButton({
                onClick: () => setDraft(draftFromProfile(profile)),
                disabled: !dirty || isBusy,
              }, t('settings.reset')),
              ActionButton({ variant: 'primary', type: 'submit', disabled: !dirty || isBusy },
                isBusy ? t('common.saving') : t('settings.save'))))),
        h('section', { className: 'wa-card' },
          h('h3', { className: 'wa-card-title' }, t('settings.privacyTitle')),
          h('ul', { className: 'wa-privacy' },
            h('li', null, t('settings.privacy1')),
            h('li', null, t('settings.privacy2')),
            h('li', null, t('settings.privacy3')))))
    }
