    function NavSpark(props) {
      const size = props && props.size ? props.size : 18
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        'aria-hidden': true, style: { display: 'block' },
      },
      h('path', {
        d: 'M12 2.8c0 5.2-2.4 8-7.5 8 5.1 0 7.5 2.8 7.5 8 0-5.2 2.4-8 7.5-8-5.1 0-7.5-2.8-7.5-8Z',
        fill: 'currentColor',
      }),
      h('circle', { cx: 19.2, cy: 18.4, r: 1.35, fill: 'currentColor', opacity: 0.55 }))
    }

    function CapabilityIcon({ name, size = 18 }) {
      const common = {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, className: 'wa-svg',
      }
      if (name === 'search') {
        return h('svg', common, h('circle', { cx: 11, cy: 11, r: 7 }), h('path', { d: 'm16.5 16.5 4.5 4.5' }))
      }
      if (name === 'reminder') {
        return h('svg', common,
          h('path', { d: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9' }),
          h('path', { d: 'M10 21h4' }))
      }
      if (name === 'meeting') {
        return h('svg', common,
          h('path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }),
          h('circle', { cx: 9, cy: 7, r: 4 }),
          h('path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }),
          h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }))
      }
      if (name === 'weekly') {
        return h('svg', common,
          h('rect', { x: 3, y: 4, width: 18, height: 17, rx: 2 }),
          h('path', { d: 'M8 2v4M16 2v4M3 10h18M8 14h3M8 17.5h6' }))
      }
      if (name === 'doc') {
        return h('svg', common,
          h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
          h('path', { d: 'M14 2v6h6M8 13h8M8 17h6' }))
      }
      if (name === 'code') {
        return h('svg', common,
          h('path', { d: 'm16 18 6-6-6-6M8 6l-6 6 6 6M14 4l-4 16' }))
      }
      if (name === 'stats') {
        return h('svg', common,
          h('path', { d: 'M4 20V11M10 20V4M16 20v-7M22 20V7' }))
      }
      return h('svg', common,
        h('circle', { cx: 12, cy: 12, r: 9 }),
        h('path', { d: 'm15.8 8.2-2.1 5.5-5.5 2.1 2.1-5.5 5.5-2.1Z' }))
    }

    function ActionButton({ variant = 'secondary', small = false, className, type = 'button', children, ...rest }, directChildren) {
      const label = children === undefined ? directChildren : children
      return h('button', {
        type,
        className: cx(
          'wa-btn',
          variant === 'primary' && 'wa-btn-primary',
          variant === 'ghost' && 'wa-btn-ghost',
          variant === 'danger' && 'wa-btn-danger',
          small && 'wa-btn-sm',
          className,
        ),
        ...rest,
      }, label)
    }

    function ProgressBar({ value, label }) {
      const safe = Math.max(0, Math.min(100, Number(value) || 0))
      return h('div', {
        className: 'wa-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100,
        'aria-valuenow': safe, 'aria-label': label,
      }, h('span', { style: { width: `${safe}%` } }))
    }
