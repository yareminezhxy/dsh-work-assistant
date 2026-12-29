window.__ModuleLoader__.load({
  id: '@local/dsh-work-assistant',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback, useId, useSyncExternalStore } = React

    const NS = 'work-assistant'
    const PANEL_ID = 'work-assistant'
    const API_PATH = '/api/work-assistant'
    const MEMORY_CATEGORIES = ['preference', 'habit', 'background', 'goal', 'rule', 'project', 'decision', 'experience', 'knowledge', 'other']
    const GOAL_CATEGORIES = ['tech', 'ai', 'workplace', 'thinking', 'other']
    const GOAL_STATUSES = ['active', 'paused', 'completed']
    const CAPABILITY_IDS = ['search', 'reminder', 'meeting', 'weekly', 'doc', 'code', 'stats', 'coach']
    const PROFILE_FIELDS = ['assistantName', 'userName', 'role', 'tone', 'replyStyle', 'principles']

    /* @sections */

    return {
      inject: ['slots', 'locale', 'sessions', 'workspaces', 'uiSession', 'remote', 'remote.desktopFiles'],
      __messages: DICTS,
      __panelId: PANEL_ID,
      __test: {
        buildChatItems, liveFromEntries, conversationTitleFromText,
        chooseWorkAssistantCwd, waitForWorkspaceSnapshot, formatChatTime,
        groupChatTimeline, pendingApprovalReason, pendingApprovalDetail, buildQuestionAnswerItems,
        decodeLocalPath, isLocalFileLinkTarget, isPathLikeOpenTarget, resolveLocalFilePath, isBlockedOpenPath, renderMarkdown,
        buildRemotePendingPayload,
        shortSessionId, sessionUpdatedTime, nativeSessionTitle, nativeVisibleSessions,
        nativeWorkspaceIdentity, prepareNativeWorkspaceAction, validateNativeOpenSession,
        normalizeNativeError, waitForNativeSessionVisible,
      },
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICTS), 'work-assistant: dictionaries')
        ctx.effect(() => installStyles(), 'work-assistant: scoped styles')
        ctx.effect(() => installRemotePendingBridge(ctx), 'work-assistant: remote pending bridge')
        const t = ctx.locale.bind(NS)

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 5,
          locale: NS,
          label: () => t('nav'),
        }, NavSpark))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({
            sessions: ctx.sessions, workspaces: ctx.workspaces, uiSession: ctx.uiSession,
            remote: ctx.remote, uiWorkspace: ctx.get?.('uiWorkspace'),
          }),
        }, WorkAssistantChatPage))
      },
    }
  },
})
