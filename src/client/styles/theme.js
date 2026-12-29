    const CSS_TEXT = `
.wa-root {
  height: 100%;
  min-height: 0;
  overflow: auto;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
  scrollbar-gutter: stable;
}
.wa-root *, .wa-root *::before, .wa-root *::after { box-sizing: border-box; }
.wa-root h1, .wa-root h2, .wa-root h3, .wa-root h4, .wa-root p { margin: 0; }
.wa-root button, .wa-root input, .wa-root select, .wa-root textarea { font-family: inherit; }
.wa-svg { flex: none; display: block; }
.wa-shell { max-width: 1080px; margin: 0 auto; padding: 0 clamp(20px, 4vw, 40px) 56px; }
.wa-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding-top: 28px; }
html[data-platform='darwin'] .wa-heading { padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px)); }
.wa-heading-copy { min-width: 0; }
.wa-eyebrow, .wa-kicker { color: var(--dsw-alias-brand-primary); font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; }
.wa-heading h1 { margin-top: 4px; font-size: 22px; font-weight: 600; line-height: 1.3; }
.wa-subtitle { margin-top: 4px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.wa-heading-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.wa-tabs { display: flex; gap: 2px; margin: 18px 0 16px; border-bottom: 1px solid var(--dsw-alias-border-l1); overflow-x: auto; }
.wa-tab {
  display: inline-flex; align-items: center; gap: 6px; flex: none; height: 38px; padding: 0 14px;
  border: 0; border-bottom: 2px solid transparent; margin-bottom: -1px; background: transparent;
  color: var(--dsw-alias-label-secondary); font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap;
}
.wa-tab:hover { color: var(--dsw-alias-label-primary); }
.wa-tab[aria-current='true'] { color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-brand-primary); }
.wa-tab:focus-visible, .wa-btn:focus-visible, .wa-cap:focus-visible, .wa-chip:focus-visible, .wa-stat-button:focus-visible, .wa-preset:focus-visible, .wa-row-x:focus-visible, .wa-input:focus-visible, .wa-select:focus-visible, .wa-textarea:focus-visible, .wa-range:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px;
}
.wa-card.wa-task { padding: 0; }
.wa-task-head { display: flex; align-items: center; gap: 14px; width: 100%; background: transparent; border: none; font: inherit; color: inherit; padding: 15px 18px; text-align: left; cursor: pointer; border-radius: inherit; }
.wa-task-head:hover { background: var(--dsw-alias-bg-layer-2); }
.wa-task-copy { display: grid; min-width: 0; gap: 5px; flex: 1; }
.wa-task-copy strong { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 500; }
.wa-task-status { font-size: 12px; font-weight: 500; white-space: nowrap; }
.wa-task-attention { color: var(--dsw-alias-state-warn-primary, #ce892d); }
.wa-task-completed { color: var(--dsw-alias-state-success-primary, #259665); }
.wa-task-active { color: var(--dsw-alias-brand-primary); }
.wa-task-body { padding: 0 18px 16px; font-size: 13px; overflow-wrap: anywhere; }
.wa-task-board { gap: 10px; padding: 14px 16px; }
.wa-task-board-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
.wa-task-board-project { display: grid; gap: 8px; min-width: 0; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-2); }
.wa-task-board-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.wa-task-board-alias { font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
.wa-task-board-stats { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.wa-task-board-tasks { display: grid; gap: 5px; }
.wa-task-board-item { appearance: none; display: flex; align-items: center; gap: 6px; width: 100%; padding: 5px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 1.45; text-align: left; cursor: pointer; }
.wa-task-board-item:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, var(--dsw-alias-border-l1)); }
.wa-task-board-item[aria-pressed='true'] { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 56%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1)); }
.wa-task-board-item:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.wa-task-board-id { font-weight: 600; white-space: nowrap; }
.wa-task-board-status { flex: 1; min-width: 0; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wa-task-board-item .wa-badge { flex: none; }
.wa-experience { display: grid; gap: 10px; margin: 12px 0; }
.wa-experience .wa-card { padding: 12px; }
.wa-task-files { display: grid; gap: 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; padding: 12px; margin-bottom: 14px; }
.wa-task-files .wa-card-head { align-items: center; }
.wa-task-body pre { font: inherit; white-space: pre-wrap; max-height: 320px; overflow: auto; line-height: 1.65; }
.wa-remote-commands { margin: 0; padding: 10px 12px; border-radius: 10px; background: var(--dsw-alias-bg-layer-2); font-size: 12px; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.7; }
.wa-sync-dot { display: inline-block; width: 7px; height: 7px; margin-left: 6px; border-radius: 50%; background: #e34e51; vertical-align: middle; }
.wa-watch-controls { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; font-size: 13px; }
.wa-watch-controls .wa-select { width: auto; }
.wa-sync-state { font-size: 13px; font-weight: 600; }
.wa-sync-current { color: var(--dsw-alias-state-success-primary, #249b66); }
.wa-sync-error, .wa-sync-conflict, .wa-sync-missing { color: var(--dsw-alias-state-error-primary, #df5959); }
.wa-sync-remote, .wa-sync-initial { color: var(--dsw-alias-state-warn-primary, #cf881f); }
.wa-sync-local { color: var(--dsw-alias-brand-primary); }
.wa-tab-badge {
  display: inline-flex; align-items: center; justify-content: center; min-width: 17px; height: 17px; padding: 0 5px;
  border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 22%, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary); font-size: 10px; font-weight: 600;
}
.wa-notice-slot { min-height: 0; }
.wa-notice { display: flex; gap: 8px; align-items: flex-start; margin-bottom: 14px; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); font-size: 13px; }
.wa-notice-success { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 35%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.wa-notice-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.wa-notice-warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #ce892d) 55%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #ce892d) 12%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-state-warn-primary, #ce892d); font-weight: 500; }
.wa-notice-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.wa-notice .wa-row-x { margin: -4px -6px -4px 2px; }
.wa-panel:focus { outline: none; }
.wa-stack { display: flex; flex-direction: column; gap: 18px; }
.wa-row { display: flex; align-items: center; gap: 8px; }
.wa-row-wrap { flex-wrap: wrap; }
.wa-muted { color: var(--dsw-alias-label-secondary); }
.wa-meta { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.wa-hint { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.65; }
.wa-inline-error { margin-top: 10px; color: var(--dsw-alias-state-error-primary); font-size: 12px; }
.wa-kicker { display: block; margin-bottom: 4px; }
.wa-btn {
  appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 13px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 500; line-height: 1; cursor: pointer; white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.wa-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 48%, var(--dsw-alias-border-l2)); }
.wa-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.wa-btn-primary { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 58%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, var(--dsw-alias-bg-layer-1)); font-weight: 600; }
.wa-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 31%, var(--dsw-alias-bg-layer-1)); }
.wa-btn-ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }
.wa-btn-ghost:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); border-color: transparent; }
.wa-btn-danger { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 38%, var(--dsw-alias-border-l1)); background: transparent; color: var(--dsw-alias-state-error-primary); }
.wa-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, var(--dsw-alias-bg-layer-1)); border-color: var(--dsw-alias-state-error-primary); }
.wa-btn-sm { height: 28px; padding: 0 10px; border-radius: 8px; font-size: 12px; }
.wa-row-x { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 26px; height: 26px; padding: 0; border: 1px solid transparent; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 18px; line-height: 1; cursor: pointer; }
.wa-row-x:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.wa-row-x:disabled { opacity: 0.45; cursor: not-allowed; }
.wa-row-x-large { width: 30px; height: 30px; }
.wa-card { display: flex; flex-direction: column; gap: 12px; min-width: 0; padding: 18px 20px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.wa-remote-code-box { display: flex; flex-direction: column; gap: 8px; padding: 14px 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-2); }
.wa-remote-code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 30px; line-height: 1.2; letter-spacing: 0.18em; font-weight: 700; }
.wa-remote-binding-request { padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warning-primary, var(--dsw-alias-brand-primary)) 40%, var(--dsw-alias-border-l1)); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-warning-primary, var(--dsw-alias-brand-primary)) 7%, var(--dsw-alias-bg-layer-1)); }
.wa-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.wa-card-title { font-size: 15px; font-weight: 600; }
.wa-card-head h2 { font-size: 16px; font-weight: 600; line-height: 1.45; }
.wa-card-sub { margin-top: 3px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.wa-section-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.wa-section-head h2 { font-size: 17px; font-weight: 600; line-height: 1.45; }
.wa-section-head p { max-width: 740px; margin-top: 4px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.65; }
.wa-hero {
  display: flex; align-items: flex-start; gap: 16px; padding: 24px; overflow: hidden; border-radius: 18px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, var(--dsw-alias-border-l1));
  background: linear-gradient(135deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 58%);
}
.wa-hero-mark { flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 32%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 17%, var(--dsw-alias-bg-base)); font-size: 21px; font-weight: 600; }
.wa-hero-copy { min-width: 0; display: flex; flex-direction: column; gap: 5px; }
.wa-hero h2 { font-size: 23px; font-weight: 600; line-height: 1.35; }
.wa-hero-role { font-size: 14px; }
.wa-hero-meta { color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.65; }
.wa-hero .wa-row { margin-top: 8px; }
.wa-callout {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 16px; border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 38%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.wa-callout-copy { display: flex; flex-direction: column; gap: 2px; }
.wa-callout-copy strong { font-size: 13px; font-weight: 600; }
.wa-callout-copy .wa-muted { font-size: 12px; }
.wa-cap-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 12px; }
.wa-cap {
  display: flex; align-items: flex-start; gap: 10px; text-align: left; min-height: 92px; padding: 13px;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary); cursor: pointer; transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease;
}
.wa-cap:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, var(--dsw-alias-bg-layer-1)); transform: translateY(-1px); }
.wa-cap-icon { flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--dsw-alias-bg-layer-2)); color: var(--dsw-alias-brand-primary); }
.wa-cap-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.wa-cap-title { font-size: 13.5px; font-weight: 600; line-height: 1.4; }
.wa-cap-desc { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.wa-two-col { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; align-items: start; }
.wa-stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.wa-stat { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; min-width: 0; padding: 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); text-align: left; }
.wa-stat-passive { justify-content: center; min-height: 60px; }
.wa-stat-button { cursor: pointer; appearance: none; font: inherit; }
.wa-stat-button:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 44%, var(--dsw-alias-border-l1)); }
.wa-stat-value { font-size: 24px; line-height: 1.2; font-weight: 600; font-variant-numeric: tabular-nums; }
.wa-stat-label { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
.wa-panel .wa-stat-label { font-size: 12px; }
.wa-reminder-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.wa-reminder-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-2); }
.wa-reminder-main { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.wa-reminder-title { font-size: 13px; font-weight: 500; overflow-wrap: anywhere; }
.wa-reminder-more { margin-top: 2px; }
.wa-mini-goals { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.wa-goal-mini { display: flex; flex-direction: column; gap: 7px; padding: 12px 14px; border-radius: 11px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); min-width: 0; }
.wa-goal-mini-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.wa-goal-mini-head strong { font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
.wa-progress { width: 100%; height: 7px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l1); }
.wa-progress > span { display: block; height: 100%; border-radius: 999px; background: var(--dsw-alias-brand-primary); transition: width 0.2s ease; }
.wa-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 26px 18px; text-align: center; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 12px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.wa-empty-compact { padding: 16px 12px; font-size: 12.5px; }
.wa-empty-tall { padding: 36px 20px; }
.wa-empty-title { color: var(--dsw-alias-label-primary); font-size: 15px; font-weight: 600; }
.wa-list { display: flex; flex-direction: column; gap: 10px; }
.wa-library-grid, .wa-category-grid { display:grid; gap:8px; grid-template-columns:repeat(3,minmax(0,1fr)); }
.wa-category-grid { grid-template-columns:repeat(auto-fit,minmax(145px,1fr)); }
.wa-root .wa-chip.wa-layer { display:grid; text-align:left; gap:5px; border-radius:10px; padding:10px 12px; white-space:normal; }
.wa-layer strong { font-size:14px; }
.wa-layer small { font-size:11px; font-variant-numeric:tabular-nums; color:var(--dsw-alias-label-secondary); }
.wa-layer:disabled { opacity:.65; cursor:default; }
.wa-quota-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.wa-quota { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.wa-chip-row { display: flex; flex-wrap: wrap; gap: 7px; }
.wa-chip { appearance: none; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); border-radius: 999px; padding: 5px 11px; font: inherit; font-size: 12px; line-height: 1.45; cursor: pointer; }
.wa-chip:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, var(--dsw-alias-border-l1)); color: var(--dsw-alias-label-primary); }
.wa-chip[aria-pressed='true'] { color: var(--dsw-alias-label-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 56%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1)); font-weight: 500; }
.wa-item { display: flex; flex-direction: column; gap: 8px; min-width: 0; padding: 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
.wa-item-pending { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 38%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 5%, var(--dsw-alias-bg-layer-1)); }
.wa-item-expired { opacity: 0.68; }
.wa-item-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.wa-tag-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.wa-badge { display: inline-flex; align-items: center; border: 1px solid transparent; border-radius: 999px; padding: 2px 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; font-weight: 500; white-space: nowrap; }
.wa-badge-accent { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-label-primary); }
.wa-badge-warm, .wa-badge-warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 30%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-label-primary); }
.wa-badge-success { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 32%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-label-primary); }
.wa-badge-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-state-error-primary); }
.wa-badge-muted { border-color: var(--dsw-alias-border-l1); background: transparent; }
.wa-importance { color: var(--dsw-alias-label-secondary); font-size: 11.5px; white-space: nowrap; }
.wa-item-content { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 14px; line-height: 1.65; }
.wa-item-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.wa-item-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 2px; }
.wa-goal-card { gap: 10px; }
.wa-goal-title { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.45; overflow-wrap: anywhere; }
.wa-goal-target { font-size: 13px; line-height: 1.65; overflow-wrap: anywhere; }
.wa-checkin-history { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.wa-checkin-history summary { cursor: pointer; width: fit-content; border-radius: 6px; color: var(--dsw-alias-label-secondary); font-weight: 500; }
.wa-checkin-history summary:hover { color: var(--dsw-alias-label-primary); }
.wa-checkin-history summary:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.wa-checkin-list { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.wa-checkin-list > li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; padding: 7px 9px; border-radius: 8px; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); }
.wa-checkin-date { flex: none; color: var(--dsw-alias-label-secondary); }
.wa-checkin-note { color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
.wa-form-card { display: flex; flex-direction: column; gap: 0; padding: 18px 20px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 36%, var(--dsw-alias-border-l1)); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.wa-form-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
.wa-form-head h3 { font-size: 16px; font-weight: 600; }
.wa-form-hint { margin-bottom: 12px; }
.wa-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 14px; }
.wa-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.wa-field-wide { grid-column: 1 / -1; }
.wa-field label { font-size: 12.5px; font-weight: 500; line-height: 1.5; color: var(--dsw-alias-label-primary); }
.wa-input, .wa-select, .wa-textarea { width: 100%; min-width: 0; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); padding: 8px 10px; font-size: 13px; line-height: 1.5; }
.wa-input { height: 36px; padding-top: 0; padding-bottom: 0; }
.wa-select { height: 36px; padding-top: 0; padding-bottom: 0; }
.wa-textarea { resize: vertical; min-height: 64px; }
.wa-input::placeholder, .wa-textarea::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.82; }
.wa-input:hover, .wa-select:hover, .wa-textarea:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l2)); }
.wa-range { width: 100%; height: 32px; padding: 0; accent-color: var(--dsw-alias-brand-primary); background: transparent; }
.wa-form-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
.wa-form-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.wa-preset-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.wa-preset { text-align: left; padding: 13px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); cursor: pointer; }
.wa-preset:hover:not(:disabled) { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, var(--dsw-alias-border-l1)); }
.wa-preset[aria-pressed='true'] { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 65%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1)); box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent); }
.wa-preset h4 { margin: 0 0 4px; font-size: 13px; font-weight: 600; line-height: 1.45; }
.wa-preset p { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.wa-unsaved { color: var(--dsw-alias-state-warn-primary); font-size: 12px; }
.wa-preview { display: flex; align-items: flex-start; gap: 10px; margin-top: 14px; padding: 13px 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-2); }
.wa-preview-avatar { flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, var(--dsw-alias-bg-layer-1)); font-size: 13px; font-weight: 600; }
.wa-preview-copy { min-width: 0; }
.wa-preview-label { margin-bottom: 3px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.wa-preview p { margin: 0; font-size: 13px; line-height: 1.65; overflow-wrap: anywhere; }
.wa-privacy { display: flex; flex-direction: column; gap: 5px; margin: 0; padding-left: 18px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.7; }
.wa-loading, .wa-error-page { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; min-height: 45vh; color: var(--dsw-alias-label-secondary); text-align: center; font-size: 13px; }
.wa-spinner { width: 20px; height: 20px; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); border-radius: 50%; animation: wa-spin 0.8s linear infinite; }
.wa-error-mark { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, var(--dsw-alias-border-l1)); color: var(--dsw-alias-state-error-primary); font-weight: 600; }
@keyframes wa-spin { to { transform: rotate(360deg); } }
@media (max-width: 900px) {
  .wa-cap-grid, .wa-preset-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .wa-two-col { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 620px) {
  .wa-shell { padding-inline: 16px; }
  .wa-heading { align-items: flex-start; }
  .wa-heading-actions { width: 100%; }
  .wa-heading-actions .wa-btn { flex: 1; }
  .wa-hero { padding: 18px; gap: 12px; }
  .wa-hero h2 { font-size: 20px; }
  .wa-stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .wa-mini-goals { grid-template-columns: minmax(0, 1fr); }
  .wa-form-grid { grid-template-columns: minmax(0, 1fr); }
  .wa-card, .wa-form-card { padding: 16px; }
}
@media (max-width: 460px) {
  .wa-cap-grid, .wa-preset-grid { grid-template-columns: minmax(0, 1fr); }
  .wa-tab { padding-inline: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .wa-spinner { animation-duration: 2.4s; }
  .wa-cap, .wa-btn, .wa-progress > span { transition: none; }
  .wa-cap:hover { transform: none; }
}
.wa-chat-root { height: 100%; min-height: 0; overflow: hidden; display: flex; }
.wa-chat-shell { position: relative; display: flex; width: 100%; height: 100%; min-height: 0; }
.wa-chat-history {
  flex: none; width: 252px; min-height: 0; display: flex; flex-direction: column;
  padding: 24px 12px 12px; border-right: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-specific-sidebar-fill);
}
html[data-platform='darwin'] .wa-chat-history { padding-top: calc(24px + var(--dsh-frame-top-clearance, 0px)); }
.wa-chat-history-head { display: flex; flex-direction: column; gap: 11px; padding: 0 4px 12px; }
.wa-chat-brand { display: flex; align-items: center; gap: 8px; padding: 0 2px; font-size: 15px; font-weight: 600; line-height: 1.5; }
.wa-chat-brand-mark { flex: none; display: grid; place-items: center; width: 27px; height: 27px; border-radius: 8px; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, var(--dsw-alias-bg-layer-2)); }
.wa-chat-history-head .wa-btn { width: 100%; height: 32px; }
.wa-chat-history-list { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; padding: 2px 0 8px; }
.wa-chat-history-empty { margin: 8px 4px; padding: 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.65; }
.wa-chat-history-row { display: flex; align-items: center; gap: 2px; border-radius: 9px; }
.wa-chat-history-row:hover { background: var(--dsw-alias-bg-layer-2); }
.wa-chat-history-selected { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1)); }
.wa-chat-history-item { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; padding: 8px 9px; border: 0; border-radius: 9px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; text-align: left; cursor: pointer; }
.wa-chat-history-item:hover { color: var(--dsw-alias-label-primary); }
.wa-chat-history-item:focus-visible, .wa-chat-history-remove:focus-visible, .wa-chat-suggestion:focus-visible, .wa-chat-menu:focus-visible, .wa-chat-reasoning summary:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px;
}
.wa-chat-history-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; line-height: 1.5; font-weight: 500; }
.wa-chat-history-meta { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; min-width: 0; }
.wa-chat-history-time { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.4; }
.wa-chat-history-badge { display: inline-flex; align-items: center; height: 17px; padding: 0 6px; border-radius: 999px; font-size: 10.5px; line-height: 1; font-weight: 500; white-space: nowrap; }
.wa-chat-history-badge[data-kind='running'] { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-2)); }
.wa-chat-history-badge[data-kind='pending'] { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 24%, var(--dsw-alias-bg-layer-2)); }
.wa-chat-history-remove { flex: none; display: inline-grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 16px; line-height: 1; cursor: pointer; opacity: 0; }
.wa-chat-history-row:hover .wa-chat-history-remove, .wa-chat-history-remove:focus-visible { opacity: 1; }
.wa-chat-history-remove:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); }
.wa-chat-history-foot { flex: none; padding: 10px 5px 2px; border-top: 1px solid var(--dsw-alias-border-l1); }
.wa-chat-main { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; background: var(--dsw-alias-bg-base); }
.wa-chat-header { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 24px clamp(18px, 3vw, 32px) 12px; border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 72%, transparent); }
html[data-platform='darwin'] .wa-chat-header { padding-top: calc(24px + var(--dsh-frame-top-clearance, 0px)); }
.wa-chat-title-wrap { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.wa-chat-title { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 17px; font-weight: 600; line-height: 1.45; }
.wa-chat-subtitle { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.4; }
.wa-chat-header-actions { flex: none; display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 6px; }
.wa-chat-menu { display: none !important; }
.wa-chat-history-scrim { display: none; }
.wa-project-picker { min-width:0; display:grid; gap:8px; }
.wa-scene-bar .wa-project-picker { flex:1 1 300px; max-height:36vh; overflow:auto; }
.wa-project-tools { display:flex; gap:7px; align-items:center; flex-wrap:wrap; }
.wa-project-tools .wa-select, .wa-project-tools .wa-input { width:auto; flex:1 1 130px; min-width:0; }
.wa-project-tools .wa-btn { max-width:100%; overflow:hidden; text-overflow:ellipsis; }
.wa-project-list { overflow:auto; max-height:260px; }
.wa-project-row { display:flex; align-items:center; gap:10px; padding:4px 10px; border-radius:8px; }
.wa-project-row:hover,.wa-project-row[data-selected=true] { background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-1)); }
.wa-project-row > button:first-child { display:flex; flex:1; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px; min-width:0; padding:8px 0; cursor:pointer; font:inherit; text-align:left; color:inherit; border:0; background:none; }
.wa-project-row strong,.wa-project-picker .wa-meta { overflow-wrap:anywhere; }
.wa-project-row small { color:var(--dsw-alias-label-secondary); font-size:12px; }
.wa-scene-bar { display:flex; flex-wrap:wrap; align-items:center; gap:10px; flex:none; padding:8px clamp(16px,3vw,28px); }
.wa-scene-bar .wa-select { width:auto; padding:5px 10px; font-size:12px; }
.wa-scene-bar small { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:45%; }
.wa-recall { max-height:24vh; overflow:auto; padding:12px 24px; font-size:13px; overflow-wrap:anywhere; background:var(--dsw-alias-bg-layer-1); }
.wa-chat-notice { flex: none; padding: 8px clamp(16px, 3vw, 28px) 0; }
.wa-chat-notice .wa-notice { max-width: 820px; margin: 0 auto; }
.wa-chat-scroll { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; padding: 18px clamp(16px, 3vw, 28px) 0; scrollbar-gutter: stable; }
.wa-chat-thread { flex: 1; width: 100%; max-width: 820px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; padding-bottom: 18px; }
.wa-chat-thread-empty { justify-content: center; }
.wa-chat-welcome { display: flex; flex-direction: column; align-items: center; gap: 9px; padding: 18px 0 12px; text-align: center; }
.wa-chat-welcome-mark { display: grid; place-items: center; width: 50px; height: 50px; border-radius: 16px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-border-l1)); color: var(--dsw-alias-brand-primary); background: linear-gradient(140deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-2))); }
.wa-chat-welcome h2 { margin: 3px 0 0; font-size: 24px; font-weight: 600; line-height: 1.4; letter-spacing: -0.01em; overflow-wrap: anywhere; }
.wa-chat-welcome p { margin: 0; max-width: 580px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.7; }
.wa-chat-capabilities { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6; }
.wa-chat-suggestions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; width: 100%; max-width: 720px; margin-top: 12px; text-align: left; }
.wa-chat-suggestion { display: flex; align-items: flex-start; gap: 8px; min-width: 0; padding: 12px 13px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 1.55; text-align: left; cursor: pointer; transition: border-color 0.15s ease, background 0.15s ease; }
.wa-chat-suggestion:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, var(--dsw-alias-bg-layer-1)); }
.wa-chat-suggestion-plus { flex: none; color: var(--dsw-alias-brand-primary); font-size: 16px; line-height: 1.25; font-weight: 500; }
.wa-chat-message { display: flex; flex-direction: column; gap: 5px; width: 100%; min-width: 0; }
.wa-chat-row { display: flex; align-items: flex-start; gap: 10px; width: 100%; min-width: 0; }
.wa-chat-row-user { justify-content: flex-end; }
.wa-chat-row-assistant { justify-content: flex-start; }
.wa-chat-avatar { flex: none; display: grid; place-items: center; width: 30px; height: 30px; margin-top: 1px; border-radius: 10px; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, var(--dsw-alias-bg-layer-2)); }
.wa-chat-bubble { min-width: 0; max-width: min(86%, 720px); overflow-wrap: anywhere; font-size: 14px; line-height: 1.7; }
.wa-chat-bubble-user { white-space: pre-wrap; padding: 10px 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 27%, var(--dsw-alias-border-l1)); border-radius: 16px 16px 5px 16px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 17%, var(--dsw-alias-bg-layer-1)); line-height: 1.65; }
.wa-chat-bubble-pending { opacity: 0.68; }
.wa-chat-bubble-assistant { max-width: min(calc(100% - 40px), 760px); padding: 10px 14px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 78%, transparent); border-radius: 5px 16px 16px 16px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, var(--dsw-alias-bg-base)); }
.wa-chat-assistant-head { display: flex; align-items: baseline; gap: 8px; margin-bottom: 5px; }
.wa-chat-author { color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 600; line-height: 1.5; }
.wa-chat-message-time { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.4; }
.wa-chat-message-meta { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.4; }
.wa-chat-message-meta-user { align-self: flex-end; padding-right: 4px; }
.wa-chat-text { white-space: pre-wrap; line-height: 1.75; }
.wa-md { display: flex; flex-direction: column; gap: 8px; line-height: 1.75; }
.wa-md-paragraph { margin: 0; white-space: pre-wrap; }
.wa-md-heading { margin-top: 4px; font-size: 15px; line-height: 1.5; font-weight: 600; }
.wa-md-list { display: flex; flex-direction: column; gap: 3px; margin: 0; padding-left: 20px; }
.wa-md-list li { margin: 0; }
.wa-md-code { margin: 0; padding: 10px 12px; overflow-x: auto; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-2); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; line-height: 1.65; white-space: pre; }
.wa-md-code code { padding: 0; background: transparent; font: inherit; }
.wa-md-inline-code { padding: 1px 5px; border-radius: 5px; background: var(--dsw-alias-bg-layer-2); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.92em; }
.wa-md-link { color: var(--dsw-alias-brand-primary); text-decoration: underline; text-underline-offset: 2px; }
.wa-md-file { display: inline; padding: 1px 6px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, var(--dsw-alias-border-l1)); border-radius: 6px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-2)); color: var(--dsw-alias-label-primary); font: inherit; font-weight: 500; line-height: inherit; text-align: left; overflow-wrap: anywhere; }
button.wa-md-file { cursor: pointer; transition: background 0.15s ease, border-color 0.15s ease; }
button.wa-md-file:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, var(--dsw-alias-bg-layer-2)); }
button.wa-md-file:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.wa-md-file-static { cursor: default; }
.wa-file-preview-backdrop { position: fixed; inset: 0; z-index: 120; display: flex; align-items: center; justify-content: center; padding: 24px; background: color-mix(in srgb, var(--dsw-alias-bg-base) 66%, transparent); }
.wa-file-preview { display: flex; flex-direction: column; gap: 10px; width: min(880px, 100%); max-height: min(84vh, 780px); padding: 16px 18px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35); }
.wa-file-preview-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.wa-file-preview-heading { min-width: 0; }
.wa-file-preview-name { margin-top: 3px; font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
.wa-file-preview-path { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; overflow-wrap: anywhere; }
.wa-file-preview-body { display: flex; flex-direction: column; gap: 8px; min-height: 0; }
.wa-file-preview-content { margin: 0; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; overflow: auto; max-height: 56vh; }
.wa-file-preview-error { padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, var(--dsw-alias-border-l1)); border-radius: 10px; color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-2)); overflow-wrap: anywhere; }
.wa-file-preview-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.wa-chat-reasoning { margin: 0 0 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6; }
.wa-chat-reasoning summary { width: fit-content; cursor: pointer; border-radius: 6px; }
.wa-chat-reasoning-text { margin-top: 6px; padding: 8px 10px; border-left: 2px solid var(--dsw-alias-border-l2); white-space: pre-wrap; color: var(--dsw-alias-label-secondary); }
.wa-chat-interrupted { display: inline-block; margin-left: 6px; color: var(--dsw-alias-state-warn-primary); font-size: 11.5px; white-space: nowrap; }
.wa-chat-tool { display: flex; align-items: flex-start; gap: 7px; width: fit-content; max-width: calc(100% - 38px); min-width: 0; margin-left: 38px; padding: 4px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.wa-chat-tool-dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); }
.wa-chat-tool[data-status='done'] .wa-chat-tool-dot { background: var(--dsw-alias-state-success-primary); }
.wa-chat-tool[data-status='error'] .wa-chat-tool-dot { background: var(--dsw-alias-state-error-primary); }
.wa-tool-state { color: var(--dsw-alias-label-secondary); }
.wa-chat-trace { width: calc(100% - 40px); max-width: 720px; margin-left: 40px; border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 85%, transparent); border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 58%, transparent); overflow: hidden; }
.wa-chat-trace > summary { display: flex; align-items: center; gap: 7px; padding: 8px 11px; cursor: pointer; list-style: none; user-select: none; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.45; }
.wa-chat-trace > summary::-webkit-details-marker { display: none; }
.wa-chat-trace > summary::before { content: '›'; flex: none; color: var(--dsw-alias-label-secondary); font-size: 15px; line-height: 1; transition: transform 0.15s ease; }
.wa-chat-trace[open] > summary::before { transform: rotate(90deg); }
.wa-chat-trace > summary:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; border-radius: 10px; }
.wa-chat-trace-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
.wa-chat-trace[data-running='true'] .wa-chat-trace-dot { background: var(--dsw-alias-brand-primary); animation: wa-pulse 1.4s ease-in-out infinite; }
.wa-chat-trace[data-waiting='true'] .wa-chat-trace-dot { background: var(--dsw-alias-state-warn-primary); animation: wa-pulse 1.4s ease-in-out infinite; }
.wa-chat-trace[data-error='true'] .wa-chat-trace-dot { background: var(--dsw-alias-state-error-primary); }
.wa-chat-trace-summary { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.wa-chat-trace-time { flex: none; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.4; }
.wa-chat-trace-body { display: flex; flex-direction: column; padding: 3px 11px 9px 12px; border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 75%, transparent); }
.wa-chat-trace-item { display: flex; align-items: flex-start; gap: 7px; min-width: 0; padding: 5px 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.wa-chat-trace-item-dot { flex: none; width: 6px; height: 6px; margin-top: 5px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
.wa-chat-trace-item[data-status='running'] .wa-chat-trace-item-dot { background: var(--dsw-alias-brand-primary); animation: wa-pulse 1.4s ease-in-out infinite; }
.wa-chat-trace-item[data-waiting='true'] .wa-chat-trace-item-dot { background: var(--dsw-alias-state-warn-primary); animation: wa-pulse 1.4s ease-in-out infinite; }
.wa-chat-trace-item[data-status='error'] .wa-chat-trace-item-dot { background: var(--dsw-alias-state-error-primary); }
.wa-chat-trace-item-name { flex: 1; min-width: 0; }
.wa-chat-trace-item-time { flex: none; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.55; }
.wa-chat-approval-wrap { flex: none; padding: 0 clamp(16px, 3vw, 28px) 8px; }
.wa-chat-approval { display: flex; flex-direction: column; gap: 6px; max-width: 820px; margin: 0 auto; padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, var(--dsw-alias-border-l1)); border-radius: 14px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.wa-chat-approval-eyebrow { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 600; line-height: 1.4; letter-spacing: 0.02em; }
.wa-chat-approval-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-state-warn-primary); animation: wa-pulse 1.4s ease-in-out infinite; }
.wa-chat-approval-tool { margin-left: 2px; padding: 1px 6px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-weight: 500; }
.wa-chat-approval-title { overflow-wrap: anywhere; font-size: 14px; font-weight: 600; line-height: 1.5; }
.wa-chat-approval-reason { margin: 0; overflow-wrap: anywhere; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.65; }
.wa-chat-approval-detail-wrap { display: flex; flex-direction: column; gap: 4px; }
.wa-chat-approval-detail-label { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.4; }
.wa-chat-approval-detail { max-height: 110px; margin: 0; padding: 8px 10px; overflow: auto; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11.5px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
.wa-chat-approval-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
.wa-chat-file-open { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, var(--dsw-alias-bg-layer-1)); }
.wa-chat-file-open .wa-chat-approval-dot { background: var(--dsw-alias-brand-primary); animation: none; }
.wa-chat-file-open .wa-chat-approval-detail { max-height: 90px; }
.wa-chat-question-card { gap: 10px; }
.wa-chat-question { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.wa-chat-question + .wa-chat-question { padding-top: 10px; border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 75%, transparent); }
.wa-chat-question-header { color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 600; line-height: 1.4; letter-spacing: 0.02em; }
.wa-chat-question-title { overflow-wrap: anywhere; font-size: 13.5px; font-weight: 600; line-height: 1.55; }
.wa-chat-question-detail { max-height: 220px; overflow: auto; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.65; }
.wa-chat-question-detail .wa-md { gap: 6px; font-size: 12.5px; line-height: 1.65; }
.wa-chat-question-options { display: flex; flex-direction: column; gap: 6px; }
.wa-chat-question-option { display: flex; align-items: flex-start; gap: 8px; min-width: 0; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; }
.wa-chat-question-option:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l1)); }
.wa-chat-question-option-selected { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.wa-chat-question-option input { flex: none; margin: 3px 0 0; accent-color: var(--dsw-alias-brand-primary); }
.wa-chat-question-option-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.wa-chat-question-option-label { overflow-wrap: anywhere; font-size: 13px; line-height: 1.55; }
.wa-chat-question-option-desc { overflow-wrap: anywhere; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.wa-chat-question-custom { width: 100%; height: 34px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; outline: none; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 13px; }
.wa-chat-question-custom::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.85; }
.wa-chat-question-custom:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
@keyframes wa-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.wa-chat-error-row { display: flex; align-items: flex-start; flex-wrap: wrap; gap: 8px; width: fit-content; max-width: calc(100% - 38px); margin-left: 38px; padding: 9px 11px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, var(--dsw-alias-border-l1)); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 7%, var(--dsw-alias-bg-layer-1)); }
.wa-chat-error-mark { flex: none; display: grid; place-items: center; width: 17px; height: 17px; margin-top: 1px; border-radius: 50%; color: var(--dsw-alias-state-error-primary); font-size: 12px; font-weight: 600; line-height: 1; }
.wa-chat-error-body { flex: 1; min-width: 120px; }
.wa-chat-error-text { overflow-wrap: anywhere; color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.6; }
.wa-chat-inline-error { padding: 0 0 6px; color: var(--dsw-alias-state-warn-primary); font-size: 12px; line-height: 1.55; text-align: center; }
.wa-empty-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 4px; }
.wa-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.wa-chat-typing { display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 80%, transparent); border-radius: 5px 14px 14px 14px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 62%, var(--dsw-alias-bg-base)); color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.55; }
.wa-chat-typing::before { content: ''; flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-brand-primary); animation: wa-pulse 1.4s ease-in-out infinite; }
.wa-chat-load-older-wrap { display: flex; justify-content: center; padding: 2px 0 6px; }
.wa-chat-composer { flex: none; padding: 10px clamp(16px, 3vw, 28px) 16px; background: var(--dsw-alias-bg-base); }
.wa-chat-composer-inner { max-width: 820px; margin: 0 auto; padding: 11px 13px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 6px 24px color-mix(in srgb, var(--dsw-alias-bg-base) 34%, transparent); }
.wa-chat-input { display: block; width: 100%; min-height: 24px; max-height: 160px; padding: 2px; border: 0; outline: none; resize: none; overflow-y: auto; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 14px; line-height: 1.65; }
.wa-chat-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.82; }
.wa-chat-input:focus-visible { outline: none; }
.wa-chat-composer-inner:focus-within { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 48%, var(--dsw-alias-border-l2)); }
.wa-chat-composer-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 4px; }
.wa-chat-composer-hint { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; }
.wa-chat-composer-actions { display: flex; align-items: center; gap: 6px; flex: none; }
.wa-chat-footer-note { margin: 7px 0 0; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.4; }
@media (hover: none) {
  .wa-chat-history-remove { opacity: 0.72; }
}
@media (max-width: 900px) {
  .wa-chat-history {
    position: absolute; z-index: 30; top: 0; bottom: 0; left: 0; width: min(282px, calc(100vw - 64px));
    visibility: hidden; transform: translateX(-102%); transition: transform 0.18s ease;
    background: var(--dsw-alias-bg-layer-1); box-shadow: 0 12px 40px color-mix(in srgb, var(--dsw-alias-bg-base) 55%, transparent);
  }
  .wa-chat-history-open { visibility: visible; transform: translateX(0); }
  .wa-chat-history-scrim { display: block; position: absolute; inset: 0; z-index: 20; border: 0; padding: 0; background: color-mix(in srgb, var(--dsw-alias-bg-base) 58%, transparent); cursor: pointer; }
  .wa-chat-menu { display: inline-flex !important; }
  .wa-chat-header { flex-wrap: wrap; align-items: flex-start; }
  .wa-chat-title-wrap { flex: 1 1 180px; }
  .wa-chat-header-actions { flex-wrap: wrap; }
}
@media (max-width: 620px) {
  .wa-chat-suggestions { grid-template-columns: minmax(0, 1fr); }
  .wa-chat-bubble { max-width: 92%; }
  .wa-chat-bubble-assistant { max-width: calc(100% - 40px); }
  .wa-chat-composer-hint { display: none; }
  .wa-chat-header { padding-inline: 14px; }
  .wa-chat-scroll { padding-inline: 12px; }
  .wa-chat-composer { padding-inline: 12px; }
  .wa-chat-welcome h2 { font-size: 21px; }
}
@media (prefers-reduced-motion: reduce) {
  .wa-chat-history { transition: none; }
  .wa-chat-suggestion { transition: none; }
  .wa-chat-trace-dot, .wa-chat-trace-item-dot, .wa-chat-typing::before, .wa-chat-approval-dot { animation: none; }
  .wa-chat-trace > summary::before { transition: none; }
}
`
