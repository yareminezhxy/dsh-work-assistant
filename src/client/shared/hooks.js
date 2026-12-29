    function NoticeBar({ t, notice, onClose }) {
      if (!notice) return null
      return h('div', {
        className: cx('wa-notice', notice.kind === 'error' ? 'wa-notice-error' : 'wa-notice-success'),
        role: notice.kind === 'error' ? 'alert' : 'status',
      },
      h('span', { className: 'wa-notice-text' }, notice.text),
      h('button', {
        type: 'button', className: 'wa-row-x', 'aria-label': t('common.close'), onClick: onClose,
      }, '×'))
    }

    function useObservable(source) {
      const subscribe = useCallback(listener => source ? source.subscribe(listener) : () => {}, [source])
      const getSnapshot = useCallback(() => source ? source.getSnapshot() : undefined, [source])
      return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
    }
