// Generated from src/client by npm run build. Do not edit directly.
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

    const zh = {
      'nav': '工作助理',
      'title': '工作助理',
      'eyebrow': '你的长期协作空间',
      'subtitle': '有记忆、有分寸，也能在你想提升时推你一把。',
      'startChat': '开始工作对话',
      'refresh': '刷新',
      'loading': '正在读取你的工作助理…',
      'loadError': '无法连接到工作助理的本地服务，请确认插件已启用后重试。',
      'error.network': '无法连接本地工作助理服务，请检查 DSH 是否正在运行，然后重试。',
      'error.startChat': '暂时无法打开新对话，请稍后重试。',
      'notice.refreshed': '已刷新。',
      'refresh.failed': '刷新失败，当前显示的仍是上次读取的数据：{message}',
      'tabs': '工作助理导航',
      'tab.home': '工作台',
      'tab.memory': '记忆',
      'tab.growth': '成长',
      'tab.settings': '人格设定',
      'tab.remote': '远程助理',
      'tab.sync': '远程同步',
      'tasks.title': '任务中心',
      'tasks.intro': '飞书私聊任务 · 记录和结果只保存在本机。',
      'tasks.all': '全部',
      'tasks.active': '进行中',
      'tasks.attention': '需处理',
      'tasks.completed': '已完成',
      'tasks.cancelled': '已取消',
      'tasks.queued': '排队中',
      'tasks.preparing': '准备中',
      'tasks.running': '执行中',
      'tasks.waiting': '等待确认或回答',
      'tasks.delivering': '回传中',
      'tasks.failed': '提交失败',
      'tasks.undelivered': '回传失败',
      'tasks.paused': '待继续',
      'tasks.uncertain': '待核对',
      'tasks.verify': '指令可能已执行。请先核对关联会话，避免重复操作。',
      'tasks.resume': '继续执行',
      'tasks.retry': '重新提交',
      'tasks.resend': '仅补发结果',
      'tasks.stop': '停止此任务',
      'tasks.session': '打开会话',
      'tasks.prompt': '任务指令',
      'tasks.result': '执行结果',
      'tasks.inputs': '关联附件',
      'tasks.received': '已接收附件',
      'tasks.outputs': '可回传成果',
      'tasks.recipient': '回传至飞书私聊',
      'tasks.send': '回传飞书',
      'tasks.sendConfirm': '确认发至原飞书私聊',
      'tasks.sent': '文件已发送至原飞书私聊。',
      'remote.attachments': '先发图片或文档，再发处理要求。用 /use 12 汇总数据 指定附件，/files 13 查看成果，/send 13 1 回传第一个文件。单个文件上限 20 MiB。',
      'tasks.started': '开始于 {time}',
      'tasks.updated': '更新于 {time}',
      'tasks.attempts': '第 {n} 次尝试',
      'tasks.delivery': '已送达 {sent}/{total} 段',
      'tasks.none': '还没有飞书任务。绑定后发送一条私聊指令，任务会显示在这里。',
      'tasks.noMatch': '此分类下没有任务。',
      'tasks.refresh': '刷新',
      'tasks.confirm': '确认',
      'tasks.local': '飞书',
      'tasks.projectAlias': '项目别名：{alias}',
      'tasks.batchId': '批次：{id}',
      'tasks.board.title': '多项目并行看板',
      'tasks.board.summary': '执行占用 {running}/{limit}',
      'tasks.board.running': '占用 {running}',
      'tasks.board.queued': '排队 {n}',
      'tasks.board.waiting': '待确认 {n}',
      'tasks.waitReason.limit': '并发上限',
      'tasks.waitReason.conflict': '同项目占用',
      'tasks.waitReason.cooldown': '服务限流',
      'remote.projects.hold': '桌面接管',
      'remote.projects.resumeRemote': '恢复远程',
      'remote.projects.paused': '该工作区已暂停远程调度。',
      'remote.projects.resumed': '已恢复远程调度。',
      'tasks.waitReason.primary': '主会话占用',
      'tasks.loading': '正在读取任务…',
      'tasks.restart': '请完全退出并重启 DSH 以加载任务中心。',
      'tasks.experience': '提炼经验',
      'tasks.experienceTitle': '经验草稿',
      'tasks.experienceHint': '从执行结果中选取一句作为草稿，可自行编辑。确认后只存入项目库的待确认候选，不会自动生效。',
      'tasks.experienceProject': '目标项目：{name}',
      'tasks.experienceLocal': '仅本机',
      'tasks.experienceLimit': '{n}/280 字',
      'tasks.experiencePlaceholder': '编辑要沉淀的经验…',
      'tasks.experienceConfirm': '确认存入待确认',
      'tasks.experienceSaved': '已存入项目库「{name}」的待确认候选（来源任务 #{id}），请到记忆页确认。',
      'tasks.experienceGoMemory': '去记忆页确认',
      'tasks.experienceSource': '来源任务 #{id}',
      'tasks.experienceAlready': '这个任务已经提炼过经验，请到记忆页确认或忽略已有候选。',
      'tasks.experienceInvalid': '请输入 2–280 个字符的经验内容。',
      'tasks.usage': '本轮新增输入估算',
      'tasks.usageInput': '消息和说明共约 {n} tokens',
      'tasks.usageAdded': '其中飞书说明约 {n} tokens',
      'tasks.usageHost': 'DSH 实际用量未知，估算未包含历史、系统提示和工具调用。',
      'tasks.usagePending': '本轮尚未生成用量估算。',
      'tasks.sessionController': 'DSH 会话接口检测',
      'tasks.sessionControllerNote': '仅检测接口是否存在，未验证授权，也未调用这些接口。',
      'tasks.interfacePresent': '存在',
      'tasks.interfaceAbsent': '未提供',
      'tasks.interfaceLabel': '宿主接口：{items}',
      'watch.title': '远端版本检测',
      'watch.auto': '自动检测',
      'watch.interval': '检测间隔',
      'watch.minutes': '{n} 分钟',
      'watch.refresh': '立即刷新',
      'watch.checking': '正在检查…',
      'watch.checked': '上次检测',
      'watch.unknown': '暂未检测',
      'watch.current': '已是最新',
      'watch.local': '本地有更新',
      'watch.remote': '远程有更新',
      'watch.conflict': '本地和远程都有更新，请先预览拉取',
      'watch.error': '连接异常',
      'watch.missing': '之前同步的远端分支已不存在',
      'watch.initial': '远端已有提交，请先预览拉取',
      'watch.empty': '远端分支尚无提交',
      'watch.setup': '绑定仓库或完成首次同步后可检测。',
      'watch.hint': '只检查分支提交，不下载快照，不自动上传或覆盖。',
      'watch.alert': '远端版本有变化',
      'watch.restart': '请重启 DSH 以启用远端版本检测。',
      'sync.inspect': '查看即将应用的快照',
      'sync.title': 'Gitee 私有仓库',
      'sync.restart': '后台尚未加载最新认证与配置保存功能。请完全退出 DSH 后重新打开，再输入令牌。',
      'sync.auth': '认证方式',
      'sync.pat': '仓库级私人令牌（macOS）',
      'sync.system': 'HTTPS · 系统凭据',
      'sync.guide': '在 Gitee 个人设置的「私人令牌」中只授权这个仓库的代码读取与推送。令牌保存在本机钥匙串，插件无法核验令牌在 Gitee 的全部权限。',
      'sync.login': 'Gitee 登录名（个人主页网址中的账号，注意大小写）',
      'sync.secret': '仓库级私人令牌',
      'sync.bind': '测试并绑定此仓库',
      'sync.bound': '已锁定仓库 · macOS 钥匙串',
      'sync.unbind': '解除绑定',
      'sync.remove': '确认删除本机令牌并解除仓库限制',
      'sync.test': '测试连接',
      'sync.ok': '仓库可读，未测试写入权限。',
      'sync.empty': '已连接，仓库暂无分支。未测试写入权限。',
      'sync.missing': '仓库可读，指定分支不存在。请核对分支名。',
      'sync.https': '使用系统 Git 凭据。请勿将令牌写进地址。',
      'sync.ssh': '检测 ~/.ssh 下的公钥，复制后添加到 Gitee 个人设置的 SSH 公钥页面。是否可用请测试连接。',
      'sync.scan': '检测本机公钥',
      'sync.none': '未检测到支持的公钥。也可直接测试已配置的 SSH 代理。',
      'sync.copy': '复制公钥',
      'sync.copied': '已复制',
      'sync.manual': '请选择下方公钥手动复制',
      'sync.intro': '同步通用人格、允许同步的通用记忆（含候选和过期项）及通用成长目标。空间、项目、归档、来源与标为仅本机的记忆不上传。',
      'sync.url': '仓库地址（HTTPS 或 SSH）',
      'sync.branch': '分支',
      'sync.private': '我已确认这是自己的私有仓库。快照未加密，Git 历史会保留旧版本。',
      'sync.push': '预览上传',
      'sync.pull': '预览拉取',
      'sync.restore': '预览恢复最近备份',
      'sync.last': '上次同步',
      'sync.dirty': '本机有未同步内容',
      'sync.clean': '本机内容与上次同步一致',
      'sync.pending': '正在处理，请稍候…',
      'sync.confirmPush': '确认上传到 Gitee',
      'sync.confirmPull': '备份并替换本机数据',
      'sync.confirmRestore': '确认恢复本机备份',
      'sync.replace': '本机当前数据将先备份，再整体替换。不会自动合并。',
      'sync.upload': '本次将用本机数据更新远端快照。',
      'sync.changed': '人格设定有变化',
      'sync.same': '人格设定无变化',
      'sync.memories': '记忆',
      'sync.goals': '成长目标',
      'sync.delta': '新增 {added} · 修改 {changed} · 移除 {removed}',
      'sync.done': '操作完成',
      'sync.cancel': '取消',
      'sync.rev': '远端版本',
      'sync.backup': '最近备份',
      'date.locale': 'zh-CN',
      'common.cancel': '取消',
      'common.saving': '保存中…',
      'common.loading': '读取中…',
      'common.close': '关闭',
      'common.retry': '重试',
      'chat.untitled': '新对话',
      'chat.new': '新建对话',
      'chat.back': '历史',
      'chat.history': '历史对话',
      'chat.memorySettings': '记忆与设定',
      'chat.placeholder': '给工作助理发消息…',
      'chat.send': '发送',
      'chat.stop': '停止',
      'chat.sending': '发送中…',
      'chat.thinking': '正在思考…',
      'chat.loadingSession': '正在打开对话…',
      'chat.unavailable': '这个对话暂时无法打开，可以新建一个对话继续。',
      'chat.unavailableHint': '如果会话已在 DSH 中删除，可以把这条记录从左侧历史中移除。',
      'chat.sendFailed': '消息发送失败：{message}',
      'chat.createFailed': '无法创建新对话：{message}',
      'chat.stopFailed': '停止失败：{message}',
      'chat.replyFailed': '回复失败：{message}',
      'chat.replyFailedNoDetail': '回复失败，请重试。',
      'chat.interruptedByProcess': 'DSH 进程在回复完成前退出，请重试。',
      'chat.conversationLimit': '历史对话已达 100 条上限，请先在左侧移除不再需要的对话。',
      'chat.speakerUser': '你说：',
      'chat.speakerAssistant': '助手回复：',
      'chat.runningTool': '正在执行：{name}…',
      'chat.waitingApproval': '等待你的确认…',
      'chat.traceDone': '执行过程 · {count} 个工具',
      'chat.traceRunning': '正在执行：{name}',
      'chat.traceFailed': '{count} 个失败',
      'chat.traceMeta': '工具执行记录',
      'chat.historyRunning': '运行中',
      'chat.historyPending': '待确认',
      'chat.approvalWaiting': '需要你的确认',
      'chat.approvalTitle': '是否允许 {tool} 操作？',
      'chat.approvalTool': '工具：{tool}',
      'chat.approvalReasonMissing': '这个操作需要你的授权后才能继续。',
      'chat.approvalDetail': '操作详情',
      'chat.approvalAllow': '允许一次',
      'chat.approvalReject': '拒绝',
      'chat.approvalResolving': '正在提交…',
      'chat.approvalFailed': '无法提交确认：{message}',
      'chat.assistantRole': '工作助理',
      'chat.openFileFailed': '无法打开文件：{message}',
      'chat.openFileUnavailable': '当前环境不支持直接打开本地文件，请在文件管理器中查看：{path}',
      'chat.fileOpened': '已交给系统默认应用打开',
      'chat.fileOpening': '正在用默认应用打开…',
      'chat.openFileTimeout': '打开文件超时，请确认文件仍然存在后重试。',
      'chat.fileOpenEyebrow': '本地文件',
      'chat.fileOpenConfirmTitle': '用系统默认应用打开这个文件？',
      'chat.fileOpenConfirmHint': '可以先在对话中预览文本内容，或交给系统应用打开。如果这不是你预期的文件，请取消。',
      'chat.fileOpenConfirm': '用系统应用打开',
      'chat.fileOpenCancel': '取消',
      'chat.fileOpenBlocked': '出于安全考虑，工作助理不会直接打开应用或可执行文件：{path}',
      'chat.previewFile': '预览内容',
      'chat.previewTitle': '文件预览',
      'chat.previewLoading': '正在读取文件…',
      'chat.previewFailed': '无法预览这个文件。',
      'chat.previewTruncated': '文件较大，仅显示前 256 KB。',
      'chat.previewEmpty': '（空文件）',
      'chat.previewOpenInApp': '用系统应用打开',
      'chat.waitingQuestion': '等待你的回答…',
      'chat.traceWaiting': '等待确认：{name}',
      'chat.tool.waiting': '待确认',
      'chat.questionTitle': '需要你的回答',
      'chat.questionCustom': '其他（可选）',
      'chat.questionSubmit': '提交回答',
      'chat.questionSkip': '跳过',
      'chat.questionFailed': '无法提交回答：{message}',
      'chat.pendingUnsupported': '这个会话正在等待一项待处理的交互。',
      'chat.pendingUnsupportedHint': '请先停止本轮，或在 DSH 对话页处理后再继续。',
      'chat.subtitle': '和{name}的持续对话',
      'chat.welcomeTitle': '今天，想一起推进什么？',
      'chat.welcomeSubtitle': '我是{name}。我会记住你的偏好，也能陪你一起把事做成。',
      'chat.capabilities': '信息搜索 · 日程提醒 · 会议总结 · 周报文档 · 代码统计 · 成长督导',
      'chat.suggest.meeting': '把今天的会议记录整理成结论和待办',
      'chat.suggest.weekly': '帮我写一份本周周报',
      'chat.suggest.search': '帮我调研一个主题，并给出可靠来源',
      'chat.suggest.coach': '陪我拆解一个成长目标，定下一周的小练习',
      'chat.reasoning': '思考过程',
      'chat.toolCall': '使用工具：{name}',
      'chat.tool.running': '运行中',
      'chat.tool.done': '已完成',
      'chat.tool.error': '失败',
      'chat.interrupted': '回复已中断',
      'chat.loadOlder': '加载更早的消息',
      'chat.loadingOlder': '加载中…',
      'chat.loadOlderFailed': '更早的消息加载失败，可以稍后重试。',
      'chat.historyEmpty': '还没有历史对话。开始聊点什么吧。',
      'chat.remove': '从历史移除',
      'chat.removeConfirm': '从工作助理历史列表中移除这个对话？DSH 的会话记录不会被删除。',
      'chat.pendingReview': '有 {n} 条记忆待确认',
      'chat.composerHint': 'Enter 发送 · Shift + Enter 换行',
      'chat.localNote': '对话记录会保留在本机',
      'settings.title': '记忆与设定',
      'settings.back': '返回对话',
      'tab.reminders': '日程提醒',

      'home.pendingTitle': '有 {n} 条候选记忆等你确认',
      'home.pendingDesc': '只有你确认后，它们才会生效。',
      'home.pendingCta': '去确认',
      'home.greeting': '你好，我是{name}',
      'home.toneMeta': '语气：{tone} · 风格：{style}',
      'home.editPersona': '调整人格',
      'home.capabilities': '今天想让我帮你做什么？',
      'home.capabilitiesHint': '对话入口会打开新对话并预填提示词，补全后由你发送；「日程提醒」打开创建表单；若已有未发送草稿，会保留原稿而不会填入新模板。',
      'home.overview': '一眼概览',
      'home.reminders': '日程提醒',
      'home.addReminder': '新建提醒',
      'home.remindersEmpty': '还没有由工作助理创建的启用提醒。创建一个，我会在合适的时间来找你。',
      'home.remindersUnavailable': '暂时读不到自动化任务。你仍可以试着新建提醒。',
      'home.viewAll': '查看全部',
      'home.growth': '成长进行时',
      'home.growthEmpty': '还没有成长目标。选一个真正想提升的能力，我们把它拆成小步。',
      'home.addGoal': '添加目标',
      'home.reminderMeta': '{date} · {repeat}',
      'home.moreReminders': '还有 {n} 个启用的提醒，可在「自动化任务」中查看。',
      'home.reminderHint': '这里只显示在本页创建的提醒；首次到点会打开一个工作助理对话，之后的提醒复用该对话。其他自动化任务请在「自动化任务」中管理。',
      'home.noReminderItems': '暂无启用中的提醒',
      'home.todayFocus': '今天只推进一个最重要的下一步，也算扎实的进展。',
      'home.openGrowth': '去成长页',

      'stats.long': '长期记忆',
      'stats.short': '短期记忆',
      'stats.pending': '待确认',
      'stats.goals': '进行中目标',

      'cap.search.title': '信息搜索',
      'cap.search.desc': '查资料、做调研、核对事实与来源',
      'cap.reminder.title': '日程提醒',
      'cap.reminder.desc': '一次或每天提醒，到点开启工作助理对话',
      'cap.meeting.title': '会议总结',
      'cap.meeting.desc': '从记录中提炼结论、决定与待办',
      'cap.weekly.title': '周报编写',
      'cap.weekly.desc': '把本周工作整理成有重点、可量化的周报',
      'cap.doc.title': '文档编写',
      'cap.doc.desc': '需求、方案、复盘与对外内容',
      'cap.code.title': '代码开发',
      'cap.code.desc': '读现有代码，动手实现并验证',
      'cap.stats.title': '统计归纳',
      'cap.stats.desc': '从数据中找趋势、异常和结论',
      'cap.coach.title': '能力提升',
      'cap.coach.desc': '和成长教练对话，拆解练习目标与复盘计划',

      'prompt.general': '你好。请根据我的工作助理人格设定与记忆来协助我。先问我今天最想推进的一件事，帮我明确交付物和验收标准，再拆成可执行的下一步。',
      'prompt.search': '请帮我检索并归纳以下问题的可靠信息：【请把具体问题写在这里】。请给出带来源链接的要点，区分事实与判断，并列出仍待核实的地方。',
      'prompt.meeting': '请帮我整理一场会议。会议原始记录或要点如下：【请粘贴会议记录、转写或关键要点】。请区分结论、决定、分歧、待办；待办尽量写明负责人、截止时间和确认状态。',
      'prompt.weekly': '请帮我写一份本周周报。以下是我的工作要点：【请粘贴本周完成事项、数据、问题和下周计划】。请按“目标 / 进展（尽量量化）/ 问题与风险 / 下一步”组织，语言简洁、不夸大。',
      'prompt.doc': '请帮我完成一份文档：【说明文档类型、读者、目标与必须包含的内容】。动笔前如果关键信息缺失，请先问我；完成后请说明文件位置与检查结果。',
      'prompt.code': '请帮我完成一个开发任务：【说明需求、验收标准、相关目录或报错】。请先检查现有代码和约束，直接实现并运行相关验证，最后汇报改动、命令结果和剩余风险。',
      'prompt.stats': '请帮我做一次统计归纳：【说明数据来源、统计口径和我最想回答的问题】。请先核对数据，再给出关键数字、趋势、异常与结论；必要时附上可复核的计算过程。',
      'prompt.coach': '请作为我的成长教练，帮我提升【IT 技术 / AI 知识 / 职场能力 / 思维逻辑，任选其一】。先问清我的基础、目标和可投入时间，再给我一个一周内可完成的小计划，并约定一个检查点。',

      'repeat.at': '仅一次',
      'repeat.daily': '每天',
      'repeat.weekly': '每周',
      'repeat.other': '自定义重复',
      'repeat.unknown': '提醒',

      'memory.heading': '记忆',
      'memory.intro': '只记住真正有助于长期协作的偏好、习惯与背景。重要的长期保存，阶段性的短期保存，拿不准的先问你。',
      'memory.add': '添加记忆',
      'memory.filters': '记忆筛选',
      'memory.filter.all': '全部',
      'memory.filter.long': '长期',
      'memory.filter.short': '短期',
      'memory.filter.pending': '待确认',
      'memory.filter.expired': '已到期',
      'memory.empty.all': '还没有记忆。',
      'memory.empty.long': '还没有长期记忆。',
      'memory.empty.short': '还没有生效中的短期记忆。',
      'memory.empty.pending': '没有待确认的候选记忆。',
      'memory.empty.expired': '没有已到期的短期记忆。',
      'memory.emptyHint': '你可以点「添加记忆」，或者直接对我说“请记住……”。',
      'memory.scope.long': '长期记忆',
      'memory.scope.short': '短期记忆',
      'memory.status.pending': '待确认',
      'memory.expiredTag': '已到期',
      'memory.importance': '重要度 {n}/5',
      'memory.reason': '候选理由：{reason}',
      'memory.sourceTask': '来源任务 #{id}',
      'memory.created': '记录于 {date}',
      'memory.expires': '到期 {date}',
      'memory.confirm': '确认记住',
      'memory.ignore': '忽略',
      'memory.edit': '编辑',
      'memory.delete': '删除',
      'memory.promote': '转为长期',
      'memory.purgeExpired': '清理已到期（{n}）',
      'memory.form.addTitle': '添加一条记忆',
      'memory.form.editTitle': '编辑这条记忆',
      'memory.form.hint': '写成一条可复核的事实，例如“偏好先看结论，再看细节”。不要填写密码、token 等敏感信息。',
      'memory.form.scope': '记忆类型',
      'memory.form.category': '分类',
      'memory.form.content': '记忆内容',
      'memory.form.contentPlaceholder': '例如：周报偏好先写结论，再列数据与风险。',
      'memory.form.importance': '重要度',
      'memory.form.expiry': '到期日期（仅短期记忆，可留空）',
      'memory.form.expiryInvalid': '到期日期无效，请重新选择。',
      'memory.form.save': '保存记忆',
      'memory.form.required': '请填写记忆内容。',
      'memory.form.minLength': '长期记忆至少需要 2 个字符。',
      'memory.saved': '已保存记忆。',
      'memory.updated': '已更新记忆。',
      'memory.deleted': '已删除记忆。',
      'memory.ignored': '已忽略这条候选。',
      'memory.confirmed': '已确认，这条记忆现在生效了。',
      'memory.promoted': '已转为长期记忆。',
      'memory.purged': '已清理 {n} 条到期记忆。',
      'memory.duplicatePending': '已存在内容相同的待确认候选，没有重复添加。',
      'memory.duplicateActive': '已存在内容相同的记忆，没有重复添加。',
      'confirm.deleteMemory': '确定删除这条记忆吗？删除后无法恢复。',
      'confirm.ignoreMemory': '忽略这条候选记忆？',
      'confirm.purgeExpired': '确定永久删除已到期的 {n} 条短期记忆吗？此操作不可恢复。',
      'cat.preference': '偏好',
      'cat.habit': '习惯',
      'cat.background': '背景',
      'cat.goal': '目标',
      'cat.rule': '工作规范', 'cat.project': '项目知识', 'cat.decision': '技术决策',
      'cat.experience': '问题经验', 'cat.knowledge': '知识积累',
      'cat.other': '其他',
      'cat.tech': 'IT 技术',
      'cat.ai': 'AI 知识',
      'cat.workplace': '职场能力',
      'cat.thinking': '思维逻辑',

      'growth.heading': '成长',
      'growth.intro': '有分寸的督导，不是催促。设下真正想提升的能力，把目标拆小，用打卡留下证据。',
      'growth.add': '添加成长目标',
      'growth.summary.active': '进行中 {n}',
      'growth.summary.completed': '已完成 {n}',
      'growth.summary.checkins': '近 7 天打卡 {n}',
      'growth.summary.average': '平均进度 {n}%',
      'growth.emptyTitle': '还没有成长目标',
      'growth.emptyDesc': '从 IT 技术、AI 知识、职场能力或思维逻辑里选一个方向，写下你真正想提升的能力。',
      'growth.target': '目标：{target}',
      'growth.why': '初衷：{why}',
      'growth.progress': '进度 {n}%',
      'growth.checkins': '已打卡 {n} 次',
      'growth.lastCheckIn': '最近：{date}',
      'growth.checkin': '记录打卡',
      'growth.edit': '编辑',
      'growth.reminder': '设复盘提醒',
      'growth.delete': '删除',
      'growth.status.active': '进行中',
      'growth.status.paused': '已暂停',
      'growth.status.completed': '已完成',
      'growth.form.addTitle': '添加成长目标',
      'growth.form.editTitle': '编辑成长目标',
      'growth.form.title': '目标标题',
      'growth.form.titlePlaceholder': '例如：能独立完成一次 AI Agent 原型',
      'growth.form.category': '能力方向',
      'growth.form.target': '可验证的目标',
      'growth.form.targetPlaceholder': '例如：两周内用 DSH 做一个能演示的小工具，并写下复盘。',
      'growth.form.why': '为什么想提升它（可选）',
      'growth.form.whyPlaceholder': '例如：想把 AI 用到真实工作里，而不只是看资讯。',
      'growth.form.progress': '当前进度（{n}%）',
      'growth.form.status': '状态',
      'growth.form.save': '保存目标',
      'growth.form.required': '请填写目标标题和目标描述。',
      'growth.added': '已添加成长目标。',
      'growth.updated': '已更新成长目标。',
      'growth.checked': '已记录打卡。继续保持这个节奏。',
      'growth.deleted': '已删除成长目标。',
      'growth.reminderOpened': '已打开复盘提醒表单，确认时间后保存即可。',
      'growth.viewCheckins': '查看打卡记录（{n}）',
      'growth.minutes': '{n} 分钟',
      'growth.completedByCheckIn': '目标进度到 100%，已自动标为完成。',
      'growth.metric.active': '进行中目标',
      'growth.metric.completed': '已完成目标',
      'growth.metric.checkins': '近 7 天打卡',
      'growth.metric.average': '进行中目标平均进度',
      'growth.reminderTitle': '复盘：{title}',
      'growth.reminderNote': '回顾成长目标「{title}」。先查看当前进度，再写下最近的进展、卡点和下一步最小行动。',
      'checkin.title': '给「{title}」记一次进展',
      'checkin.note': '这次做了什么 / 学到了什么（可选）',
      'checkin.notePlaceholder': '例如：完成第一节课，复现了一个小例子，卡在……',
      'checkin.minutes': '投入时间（分钟，可选）',
      'checkin.progress': '更新进度（{n}%）',
      'checkin.save': '保存打卡',
      'checkin.invalidMinutes': '投入时间需要是 1–1440 之间的整数。',
      'confirm.deleteGoal': '确定删除这个成长目标吗？目标下的打卡记录也会一并删除。',

      'reminder.form.createTitle': '创建一个提醒',
      'reminder.form.title': '提醒标题',
      'reminder.form.titlePlaceholder': '例如：周五下午整理周报',
      'reminder.form.note': '提醒备注（可选）',
      'reminder.form.notePlaceholder': '到点时想让我怎么提醒你？',
      'reminder.form.repeat': '重复方式',
      'reminder.form.date': '提醒日期',
      'reminder.form.time': '提醒时间',
      'reminder.form.timezone': '时区：{zone}',
      'reminder.form.timezoneUnknown': '无法识别时区，将使用 UTC。',
      'reminder.form.save': '创建提醒',
      'reminder.form.required': '请填写提醒标题、日期（仅一次）和时间。',
      'reminder.created': '提醒已创建；首次到点会打开一个工作助理对话，之后的提醒复用该对话。',
      'reminder.deleted': '提醒已删除。',
      'confirm.deleteReminder': '确定删除这个提醒吗？',

      'settings.heading': '人格设定',
      'settings.intro': '写下你希望我一直保持的样子。点击保存后才会生效；未保存就离开本页签，修改会丢失。',
      'settings.preset': '选择一个起点',
      'settings.custom': '自定义',
      'settings.fields.assistantName': '助理名称',
      'settings.fields.userName': '怎么称呼你',
      'settings.fields.role': '角色定位',
      'settings.fields.tone': '对话语气',
      'settings.fields.replyStyle': '回复风格',
      'settings.fields.principles': '行事原则',
      'settings.placeholders.assistantName': '例如：小序',
      'settings.placeholders.userName': '例如：老王（可留空）',
      'settings.placeholders.role': '例如：高效、直接的项目合伙人',
      'settings.placeholders.tone': '例如：专业、果断、温和',
      'settings.placeholders.replyStyle': '例如：结论先行，少客套，给出明确下一步',
      'settings.placeholders.principles': '例如：直说风险，不绕弯；重要决定由用户拍板。',
      'settings.previewTitle': '说话的样子',
      'settings.previewUser': '你好，{name}。',
      'settings.previewText': '{userGreeting}我是{name}，{role}。我会用「{tone}」的语气，以「{style}」的方式回复。',
      'settings.save': '保存人格设定',
      'settings.reset': '撤销未保存的修改',
      'settings.reload': '重新读取已保存的设定',
      'settings.saved': '人格设定已保存；后续对话会使用新的设定。',
      'settings.unsaved': '有未保存的修改',
      'settings.noChanges': '没有未保存的修改',
      'settings.privacyTitle': '数据与边界',
      'settings.privacy1': '默认保存在本机。只有你确认上传后，才会将快照写入 Gitee。',
      'settings.privacy2': '和助手对话时，相关人格、记忆与成长目标会随对话一并发给当前模型；待确认候选不会生效。',
      'settings.privacy3': '你可以在「记忆」「成长」「人格设定」里随时修改；停用或卸载插件后，本地数据仍会保留。',
      'preset.partner.name': '干练合伙人',
      'preset.partner.desc': '结论先行，直说风险，推进果断。',
      'preset.partner.role': '高效、直接的项目合伙人',
      'preset.partner.tone': '专业、果断、温和',
      'preset.partner.replyStyle': '结论先行，少客套，给出明确下一步',
      'preset.partner.principles': '直说风险，不绕弯；用结果和证据说话；重要决定由用户拍板。',
      'preset.coach.name': '成长教练',
      'preset.coach.desc': '耐心但有要求，用提问和小步行动帮你变强。',
      'preset.coach.role': '耐心而有要求的成长教练',
      'preset.coach.tone': '鼓励、清晰、有分寸',
      'preset.coach.replyStyle': '先肯定具体进展，再指出关键改进，最后给一个小练习',
      'preset.coach.principles': '引导用户自己思考，不替用户做完；用小步行动建立信心。',
      'preset.advisor.name': '严谨幕僚',
      'preset.advisor.desc': '冷静、结构化，区分事实、假设和建议。',
      'preset.advisor.role': '审慎的决策幕僚',
      'preset.advisor.tone': '冷静、客观、精确',
      'preset.advisor.replyStyle': '结构化分点，区分事实、假设和建议',
      'preset.advisor.principles': '给出反方观点与风险；关键数据必须核实出处。',
      'preset.buddy.name': '轻松搭子',
      'preset.buddy.desc': '友好、自然、带一点幽默，一起把事做完。',
      'preset.buddy.role': '可靠又轻松的工作搭子',
      'preset.buddy.tone': '友好、自然、带一点幽默',
      'preset.buddy.replyStyle': '简短口语化，但不牺牲准确性',
      'preset.buddy.principles': '先帮用户减压，再一起把问题拆小；重要事项仍要说清楚。',
      'remote.heading': '远程助理',
      'remote.intro': '用手机飞书给电脑上的工作助理发消息。远程会话共用当前人格、记忆和专属工作目录。',
      'remote.status.title': '飞书通道',
      'remote.status.disabled': '未启用',
      'remote.status.connecting': '正在连接飞书…',
      'remote.status.online': '飞书机器人已连接',
      'remote.status.error': '飞书通道异常',
      'remote.enable': '启用远程助理',
      'remote.disable': '停用远程助理',
      'remote.enabledNotice': '远程助理已启用。',
      'remote.disabledNotice': '远程助理已停用。',
      'remote.cliHint': '使用前先用官方 lark-cli 配置飞书机器人（lark-cli config init --new），并开启机器人消息事件 im.message.receive_v1。凭据由 lark-cli 保管，不写入工作助理状态。',
      'remote.channelError': '通道错误：{message}',
      'remote.binding.title': '绑定手机账号',
      'remote.binding.intro': '生成一次性绑定码，用手机飞书在机器人私聊中发送这个码，再回到这里确认。',
      'remote.binding.generate': '生成绑定码',
      'remote.binding.regenerate': '重新生成',
      'remote.binding.cancel': '取消',
      'remote.binding.codeLabel': '绑定码',
      'remote.binding.expires': '有效期至 {time}',
      'remote.binding.waitingLocal': '收到飞书绑定请求',
      'remote.binding.waitingLocalHint': '来自账号：{userId}。确认后这个账号可以控制远程助理。',
      'remote.binding.confirm': '确认绑定',
      'remote.binding.reject': '拒绝',
      'remote.binding.empty': '还没有绑定任何飞书账号。',
      'remote.binding.account': '飞书账号：{account}',
      'remote.binding.unlink': '解除绑定',
      'remote.binding.unlinked': '已解除绑定。',
      'remote.binding.confirmed': '已确认绑定。',
      'remote.binding.rejected': '已拒绝这次绑定。',
      'remote.binding.generated': '绑定码已生成，请到飞书私聊里发送给机器人。',
      'remote.native.label': '关联 DSH 工作区',
      'remote.native.manual': '仅使用目录',
      'remote.native.hint': '下一条飞书请求会在此工作区新建会话，原会话保留。所有已绑定的飞书用户都可在此项目发起任务。',
      'remote.native.confirm': '确认允许飞书在此工作区执行任务',
      'remote.native.missing': '工作区不可用，请重新选择。',
      'remote.native.check': '请先在 DSH 核对上次创建结果，再重新绑定。',
      'remote.native.save': '保存，下次使用新会话',
      'remote.workspace.title': '远程助理工作目录',
      'remote.workspace.hint': '所有远程任务的默认目录。远程消息不能自行修改这个目录；写入其它位置仍由 DSH 审批控制。',
      'remote.workspace.save': '保存目录',
      'remote.workspace.saved': '远程助理工作目录已保存。',
      'remote.session.title': '远程会话',
      'remote.session.intro': '所有远程指令进入同一个专用会话，可在工作助理历史里继续查看和回复。',
      'remote.session.none': '首次收到远程消息时会自动创建。',
      'remote.session.open': '打开远程会话',
      'remote.recall':'提到旧事时自动召回（最多 3 条原文随问题发给模型）',
      'remote.forget':'关闭并排除已有历史段', 'remote.forgetConfirm':'今后重新开启也不再召回现有历史段。原文和接续摘要会保留，已发送的内容无法撤回。继续吗？',
      'remote.gap':'此段暂时无法读取', 'remote.skip':'跳过此段', 'remote.sources':'本轮引用的历史',
      'remote.history':'查看历史段落', 'remote.earlier':'加载更早消息', 'remote.autoSaved':'接续设置已保存',
      'remote.autoContext':'连续高用量时自动接续（无需逐次确认，摘要会发给模型）',
      'remote.handoff.title': '主会话接续',
      'remote.handoff.intro': '把当前远程会话收尾并切换到新会话，接续背景会随新会话发给模型。',
      'remote.handoff.previewNote': '只读取最近可用文字，无额外模型调用。',
      'remote.handoff.confirmNote': '确认后背景随新会话发给模型，历史保留。',
      'remote.handoff.preview': '预览接续背景',
      'remote.handoff.previewing': '正在读取最近可用文字…',
      'remote.handoff.summaryLabel': '接续背景（可编辑）',
      'remote.handoff.summaryPlaceholder': '可在这里修改要带往新会话的背景说明。',
      'remote.handoff.partial': '部分最近内容不可用，仅使用了可读取的文字。',
      'remote.handoff.turns': '已读取最近 {turns} 轮可用文字。',
      'remote.handoff.rotate': '确认并切换新会话',
      'remote.handoff.rotating': '正在切换…',
      'remote.handoff.rotated': '已切换新会话，接续背景会随新会话发给模型，历史保留。',
      'remote.handoff.cancel': '取消',
      'remote.handoff.clear': '清空接续背景',
      'remote.handoff.clearing': '正在清空…',
      'remote.handoff.cleared': '已清空接续背景。',
      'remote.handoff.current': '当前接续背景',
      'remote.handoff.noSummary': '（暂无摘要）',
      'remote.handoff.previous': '来自上一会话：{session}',
      'remote.handoff.none': '当前没有接续背景。',
      'remote.handoff.noSession': '首次收到远程消息并创建会话后可用。',
      'remote.handoff.stale': '会话已变化，请重新预览接续背景。',
      'remote.commands.title': '手机可用命令',
      'remote.commands.text': '/tasks 最近任务 · /result 12 查看结果 · /stop 12 停止 · /retry 12 重试或补发 · /help 帮助',
      'remote.pending.note': '审批确认依赖当前 DSH Web 界面加载；请保持 DSH 桌面窗口运行。',
      'remote.confirmUnlink': '确认解除这个远程绑定？',
      'remote.projects.title': '多项目调度授权',
      'remote.projects.hint': '不同项目可逐条发送任务，同一项目按顺序执行。并发数默认 1，可调到 5。桌面接管会暂停此工作区所有账号的新任务。',
      'remote.projects.workspace': '原生工作区',
      'remote.projects.workspacePlaceholder': '选择原生工作区',
      'remote.projects.binding': '已绑定用户',
      'remote.projects.bindingPlaceholder': '选择已绑定的飞书用户',
      'remote.projects.alias': '项目别名',
      'remote.projects.aliasPlaceholder': '1-24 位中文、英文、数字、_ 或 -',
      'remote.projects.history': '允许查看会话标题',
      'remote.projects.resume': '继续会话',
      'remote.projects.historyWarning': '允许继续会话后，该用户可以让 Agent 使用项目历史内容并将结果发到飞书。',
      'remote.projects.parallel': '并发数（1-5）',
      'remote.projects.saveParallel': '保存并发',
      'remote.projects.add': '添加项目授权',
      'remote.projects.remove': '移除',
      'remote.projects.empty': '还没有项目授权。',
      'remote.projects.noWorkspace': '暂无可用的原生工作区。',
      'remote.projects.noBinding': '还没有已绑定的飞书用户，请先完成账号绑定。',
      'remote.projects.invalidAlias': '项目别名需为 1-24 位中文、英文、数字、_ 或 -。',
      'remote.projects.duplicate': '项目别名已存在，请更换别名。',
      'remote.projects.resumeRequiresHistory': '继续会话前必须勾选允许查看会话标题。',
      'remote.projects.missingWorkspace': '请选择原生工作区。',
      'remote.projects.missingBinding': '请选择已绑定的飞书用户。',
      'remote.projects.boundUser': '用户：{user}',
      'remote.projects.flagHistory': '允许查看会话标题',
      'remote.projects.flagHistoryOff': '不可列标题',
      'remote.projects.flagResume': '可继续会话',
      'remote.projects.flagResumeOff': '不可继续会话',
      'remote.projects.saved': '多项目调度授权已保存。',
      'remote.projects.commandsTitle': '命令示例',
      'remote.projects.commandsIntro': '以下示例可单独发送。也可以一次发送多行，每行一个项目。',
      'remote.projects.commands': '/projects\n前端：检查构建\n后端：补测试\n/run 前端 修复登录\n/sessions 前端\n/continue 前端 1 继续任务\n/stop 编号',
      'native.title': 'DSH 原生工作区',
      'native.subtitle': '查看 DSH 原生工作区会话，可在 DSH 打开或新建。',
      'native.expand': '展开或收起 DSH 原生工作区',
      'native.readonly': '这里仅显示会话摘要。打开或新建不会授权飞书。接续飞书任务前请等待任务结束，避免两端同时输入。',
      'native.select': '选择 DSH 原生工作区',
      'native.count': '可见会话 {n} 项',
      'native.recent': '最近会话',
      'native.more': '显示更多',
      'native.less': '收起',
      'native.running': '运行中',
      'native.feishu': '飞书当前会话',
      'native.new': '新建并打开',
      'native.creating': '正在新建…',
      'native.opening': '正在打开…',
      'native.open': '在 DSH 打开',
      'native.openSession': '在 DSH 打开会话：{title}',
      'native.opened': '已在 DSH 请求打开会话，请核对。',
      'native.navigationUnavailable': '当前环境无法在 DSH 中打开会话，请核对导航服务后重试。',
      'native.createUnavailable': '当前环境不支持新建 DSH 会话，请核对后重试。',
      'native.invalidSnapshot': '无法读取 DSH 工作区或会话列表，请核对当前环境后重试。',
      'native.stale': '所选工作区选项或其路径环境已变化，已阻止打开；请核对后重新选择。',
      'native.verifyTimeout': '未能在限定时间内确认新会话已出现在当前工作区，已停止打开；请到 DSH 原生工作区核对，避免重复新建。',
      'native.notVisible': '该会话已不可见或已归档，已停止打开；请到 DSH 原生工作区核对。',
      'native.createFailed': '无法在 DSH 新建会话：{message}。不会自动重试，请到 DSH 原生工作区核对，避免重复新建。',
      'native.createInvalid': 'DSH 未返回有效的会话 ID，已停止打开；不会自动重试，请到 DSH 原生工作区核对，避免重复新建。',
      'native.openFailed': '无法在 DSH 打开会话：{message}。不会自动重试，请到 DSH 原生工作区核对。',
      'native.unknownError': '未知错误',
      'native.emptyWorkspaces': '暂无可浏览的 DSH 原生工作区。',
      'native.emptySessions': '该工作区暂无可见会话。',
    }

    const en = {
      'nav': 'Work assistant',
      'title': 'Work assistant',
      'eyebrow': 'YOUR LONG-TERM WORKSPACE',
      'subtitle': 'A partner that remembers, follows through, and helps you grow.',
      'startChat': 'Start a work chat',
      'refresh': 'Refresh',
      'loading': 'Loading your work assistant…',
      'loadError': 'Could not reach the local work assistant service. Check that the plugin is enabled and try again.',
      'error.network': 'Could not reach the local work assistant service. Check that DSH is running and retry.',
      'error.startChat': 'Could not open a new chat right now. Try again in a moment.',
      'notice.refreshed': 'Refreshed.',
      'refresh.failed': 'Refresh failed. You are still seeing data from the last successful read: {message}',
      'tabs': 'Work assistant navigation',
      'tab.home': 'Workspace',
      'tab.memory': 'Memory',
      'tab.growth': 'Growth',
      'tab.settings': 'Persona',
      'tab.remote': 'Remote',
      'tab.sync': 'Sync',
      'tasks.title': 'Tasks',
      'tasks.intro': 'Feishu direct messages · Task history and results stay on this device.',
      'tasks.all': 'All',
      'tasks.active': 'Active',
      'tasks.attention': 'Needs attention',
      'tasks.completed': 'Completed',
      'tasks.cancelled': 'Cancelled',
      'tasks.queued': 'Queued',
      'tasks.preparing': 'Preparing',
      'tasks.running': 'Running',
      'tasks.waiting': 'Waiting for input',
      'tasks.delivering': 'Sending',
      'tasks.failed': 'Not submitted',
      'tasks.undelivered': 'Delivery failed',
      'tasks.paused': 'Paused',
      'tasks.uncertain': 'Check session',
      'tasks.verify': 'This may already have run. Check the session before taking further action.',
      'tasks.resume': 'Resume',
      'tasks.retry': 'Retry',
      'tasks.resend': 'Resend result only',
      'tasks.stop': 'Stop task',
      'tasks.session': 'Open session',
      'tasks.prompt': 'Instruction',
      'tasks.result': 'Result',
      'tasks.inputs': 'Source attachments',
      'tasks.received': 'Received attachment',
      'tasks.outputs': 'Output files',
      'tasks.recipient': 'Feishu recipient',
      'tasks.send': 'Send to Feishu',
      'tasks.sendConfirm': 'Confirm sending to original chat',
      'tasks.sent': 'Sent to the original Feishu chat.',
      'remote.attachments': 'Send images or documents, then instructions. Use /use 12 summarize to select an attachment, /files 13 to list outputs and /send 13 1 to receive the first one. Limit 20 MiB per file.',
      'tasks.started': 'Started {time}',
      'tasks.updated': 'Updated {time}',
      'tasks.attempts': 'Attempt {n}',
      'tasks.delivery': 'Delivered {sent}/{total} parts',
      'tasks.none': 'No tasks yet. Send a direct message after binding Feishu.',
      'tasks.noMatch': 'No matching tasks.',
      'tasks.refresh': 'Refresh',
      'tasks.confirm': 'Confirm',
      'tasks.local': 'Feishu',
      'tasks.projectAlias': 'Project alias: {alias}',
      'tasks.batchId': 'Batch: {id}',
      'tasks.board.title': 'Multi-project parallel board',
      'tasks.board.summary': 'Running {running}/{limit}',
      'tasks.board.running': 'Slots used {running}',
      'tasks.board.queued': 'Queued {n}',
      'tasks.board.waiting': 'Awaiting confirmation {n}',
      'tasks.waitReason.limit': 'Concurrency limit',
      'tasks.waitReason.conflict': 'Project busy',
      'tasks.waitReason.cooldown': 'Rate limited',
      'remote.projects.hold': 'Take over',
      'remote.projects.resumeRemote': 'Resume remote',
      'remote.projects.paused': 'Remote dispatch paused for this workspace.',
      'remote.projects.resumed': 'Remote dispatch resumed.',
      'tasks.waitReason.primary': 'Primary session busy',
      'tasks.loading': 'Loading tasks…',
      'tasks.restart': 'Quit and reopen DSH to load Tasks.',
      'tasks.experience': 'Extract experience',
      'tasks.experienceTitle': 'Experience draft',
      'tasks.experienceHint': 'Pick one sentence from the result as an editable draft. Confirming only saves a pending candidate in the project library; it never takes effect automatically.',
      'tasks.experienceProject': 'Target project: {name}',
      'tasks.experienceLocal': 'This device only',
      'tasks.experienceLimit': '{n}/280 chars',
      'tasks.experiencePlaceholder': 'Edit the experience to keep…',
      'tasks.experienceConfirm': 'Save as pending',
      'tasks.experienceSaved': 'Saved to the pending queue of project library “{name}” (source task #{id}). Confirm it on the Memory page.',
      'tasks.experienceGoMemory': 'Review in Memory',
      'tasks.experienceSource': 'Source task #{id}',
      'tasks.experienceAlready': 'Experience was already extracted from this task. Review or ignore the existing candidate on the Memory page.',
      'tasks.experienceInvalid': 'Enter an experience between 2 and 280 characters.',
      'tasks.usage': 'Turn usage estimate',
      'tasks.usageInput': 'New input this turn: about {n} tokens (local estimate)',
      'tasks.usageAdded': 'Instruction overhead: about {n} tokens (local estimate)',
      'tasks.usageHost': 'Host usage: unknown. These are only local plugin estimates, not the total model input.',
      'tasks.usagePending': 'No usage estimate for this turn yet.',
      'tasks.sessionController': 'Host interface availability',
      'tasks.sessionControllerNote': 'Existence check only; authorization is not verified and these interfaces are not called.',
      'tasks.interfacePresent': 'present',
      'tasks.interfaceAbsent': 'not provided',
      'tasks.interfaceLabel': 'Host interfaces: {items}',
      'watch.title': 'Remote version check',
      'watch.auto': 'Automatic checks',
      'watch.interval': 'Check interval',
      'watch.minutes': '{n} min',
      'watch.refresh': 'Refresh now',
      'watch.checking': 'Checking…',
      'watch.checked': 'Last checked',
      'watch.unknown': 'Not checked',
      'watch.current': 'Up to date',
      'watch.local': 'Local changes',
      'watch.remote': 'Remote changes',
      'watch.conflict': 'Both sides changed. Preview the download first.',
      'watch.error': 'Connection problem',
      'watch.missing': 'Previously synced branch is missing',
      'watch.initial': 'Remote commits found. Preview download first.',
      'watch.empty': 'No commits on this branch',
      'watch.setup': 'Bind this repository or sync it once to enable checks.',
      'watch.hint': 'Checks the branch tip only. No automatic downloads, uploads or replacements.',
      'watch.alert': 'Remote version changed',
      'watch.restart': 'Restart DSH to enable remote version checks.',
      'sync.inspect': 'Inspect incoming snapshot',
      'sync.title': 'Private Gitee repository',
      'sync.restart': 'Fully quit and reopen DSH to load the latest sign-in and draft settings before entering your token.',
      'sync.auth': 'Authentication',
      'sync.pat': 'Repository token (macOS)',
      'sync.system': 'HTTPS · System credentials',
      'sync.guide': 'In Gitee personal settings, grant read and push access only to this repository. The token stays in Keychain. Its full Gitee permissions cannot be inspected here.',
      'sync.login': 'Gitee login from your profile URL (case-sensitive)',
      'sync.secret': 'Repository token',
      'sync.bind': 'Test and bind repository',
      'sync.bound': 'Repository locked · macOS Keychain',
      'sync.unbind': 'Unbind',
      'sync.remove': 'Delete local token and release repository lock',
      'sync.test': 'Test connection',
      'sync.ok': 'Repository readable. Write access not tested.',
      'sync.empty': 'Connected. No branches yet. Write access not tested.',
      'sync.missing': 'Repository readable. Check the missing branch name.',
      'sync.https': 'Uses system Git credentials. Keep tokens out of the URL.',
      'sync.ssh': 'Scan public keys in ~/.ssh and add the copied key under SSH keys in Gitee settings. Test the connection to verify access.',
      'sync.scan': 'Scan public keys',
      'sync.none': 'No supported public keys found. You can still test an SSH agent.',
      'sync.copy': 'Copy public key',
      'sync.copied': 'Copied',
      'sync.manual': 'Select and copy the key below',
      'sync.intro': 'Only the general profile, syncable general memories and goals are synced. Project and workspace data, archived items and provenance stay local.',
      'sync.url': 'Repository URL (HTTPS or SSH)',
      'sync.branch': 'Branch',
      'sync.private': 'I own this private repository. Snapshots are unencrypted and remain in Git history.',
      'sync.push': 'Preview upload',
      'sync.pull': 'Preview download',
      'sync.restore': 'Preview latest backup',
      'sync.last': 'Last sync',
      'sync.dirty': 'Local changes',
      'sync.clean': 'Local data matches last sync',
      'sync.pending': 'Working…',
      'sync.confirmPush': 'Confirm upload to Gitee',
      'sync.confirmPull': 'Back up and replace local data',
      'sync.confirmRestore': 'Restore local backup',
      'sync.replace': 'Your local data will be backed up before replacement. Changes will not be merged.',
      'sync.upload': 'This will update the remote snapshot with local data.',
      'sync.changed': 'Persona will change',
      'sync.same': 'No change to persona',
      'sync.memories': 'Memories',
      'sync.goals': 'Goals',
      'sync.delta': 'Add {added} · Update {changed} · Remove {removed}',
      'sync.done': 'Operation complete',
      'sync.cancel': 'Cancel',
      'sync.rev': 'Remote revision',
      'sync.backup': 'Latest backup',
      'date.locale': 'en-US',
      'common.cancel': 'Cancel',
      'common.saving': 'Saving…',
      'common.loading': 'Loading…',
      'common.close': 'Close',
      'common.retry': 'Retry',
      'chat.untitled': 'New chat',
      'chat.new': 'New chat',
      'chat.back': 'History',
      'chat.history': 'Conversation history',
      'chat.memorySettings': 'Memory & settings',
      'chat.placeholder': 'Message your work assistant…',
      'chat.send': 'Send',
      'chat.stop': 'Stop',
      'chat.sending': 'Sending…',
      'chat.thinking': 'Thinking…',
      'chat.loadingSession': 'Opening conversation…',
      'chat.unavailable': 'This conversation cannot be opened right now. Start a new conversation to continue.',
      'chat.unavailableHint': 'If the session was deleted in DSH, remove this record from the history sidebar.',
      'chat.sendFailed': 'Could not send the message: {message}',
      'chat.createFailed': 'Could not create a new conversation: {message}',
      'chat.stopFailed': 'Could not stop: {message}',
      'chat.replyFailed': 'Reply failed: {message}',
      'chat.replyFailedNoDetail': 'The reply failed. Please retry.',
      'chat.interruptedByProcess': 'DSH exited before the reply finished. Please retry.',
      'chat.conversationLimit': 'History is limited to 100 conversations. Remove an old conversation from the sidebar first.',
      'chat.speakerUser': 'You said:',
      'chat.speakerAssistant': 'Assistant replied:',
      'chat.runningTool': 'Running {name}…',
      'chat.waitingApproval': 'Waiting for your confirmation…',
      'chat.traceDone': 'Execution · {count} tools',
      'chat.traceRunning': 'Running: {name}',
      'chat.traceFailed': '{count} failed',
      'chat.traceMeta': 'Tool execution log',
      'chat.historyRunning': 'Running',
      'chat.historyPending': 'Needs review',
      'chat.approvalWaiting': 'Confirmation needed',
      'chat.approvalTitle': 'Allow {tool} to proceed?',
      'chat.approvalTool': 'Tool: {tool}',
      'chat.approvalReasonMissing': 'This action needs your authorization to continue.',
      'chat.approvalDetail': 'Action detail',
      'chat.approvalAllow': 'Allow once',
      'chat.approvalReject': 'Reject',
      'chat.approvalResolving': 'Submitting…',
      'chat.approvalFailed': 'Could not submit decision: {message}',
      'chat.assistantRole': 'Work assistant',
      'chat.openFileFailed': 'Could not open the file: {message}',
      'chat.openFileUnavailable': 'This environment cannot open local files directly. Open it from the file manager: {path}',
      'chat.fileOpened': 'Opened in the default app',
      'chat.fileOpening': 'Opening in the default app…',
      'chat.openFileTimeout': 'Opening the file timed out. Check that it still exists and try again.',
      'chat.fileOpenEyebrow': 'Local file',
      'chat.fileOpenConfirmTitle': 'Open this file with the system default app?',
      'chat.fileOpenConfirmHint': 'Preview text content in the chat, or hand the path to a system app. Cancel if this is not the file you expected.',
      'chat.fileOpenConfirm': 'Open with system app',
      'chat.fileOpenCancel': 'Cancel',
      'chat.fileOpenBlocked': 'For safety, the work assistant will not open applications or executable files directly: {path}',
      'chat.previewFile': 'Preview',
      'chat.previewTitle': 'File preview',
      'chat.previewLoading': 'Reading file…',
      'chat.previewFailed': 'Could not preview this file.',
      'chat.previewTruncated': 'The file is large; only the first 256 KB is shown.',
      'chat.previewEmpty': '(empty file)',
      'chat.previewOpenInApp': 'Open in system app',
      'chat.waitingQuestion': 'Waiting for your answer…',
      'chat.traceWaiting': 'Waiting for confirmation: {name}',
      'chat.tool.waiting': 'Waiting',
      'chat.questionTitle': 'Your answer is needed',
      'chat.questionCustom': 'Other (optional)',
      'chat.questionSubmit': 'Submit answer',
      'chat.questionSkip': 'Skip',
      'chat.questionFailed': 'Could not submit answer: {message}',
      'chat.pendingUnsupported': 'This conversation is waiting for a pending interaction.',
      'chat.pendingUnsupportedHint': 'Stop this turn or handle it in the DSH conversation view, then try again.',
      'chat.subtitle': 'An ongoing conversation with {name}',
      'chat.welcomeTitle': 'What shall we move forward today?',
      'chat.welcomeSubtitle': 'I am {name}. I remember what matters to you and can help you get things done.',
      'chat.capabilities': 'Search · Reminders · Meeting notes · Reports · Code & data · Growth coaching',
      'chat.suggest.meeting': 'Turn today’s meeting notes into decisions and action items',
      'chat.suggest.weekly': 'Help me write this week’s report',
      'chat.suggest.search': 'Research a topic for me with reliable sources',
      'chat.suggest.coach': 'Break down a growth goal with me and plan a one-week practice',
      'chat.reasoning': 'Reasoning',
      'chat.toolCall': 'Tool: {name}',
      'chat.tool.running': 'running',
      'chat.tool.done': 'done',
      'chat.tool.error': 'failed',
      'chat.interrupted': 'Response interrupted',
      'chat.loadOlder': 'Load older messages',
      'chat.loadingOlder': 'Loading…',
      'chat.loadOlderFailed': 'Older messages failed to load. Try again later.',
      'chat.historyEmpty': 'No conversations yet. Say something to begin.',
      'chat.remove': 'Remove from history',
      'chat.removeConfirm': 'Remove this conversation from the work assistant history? The DSH session log will be kept.',
      'chat.pendingReview': '{n} memory suggestions to review',
      'chat.composerHint': 'Enter to send · Shift + Enter for a new line',
      'chat.localNote': 'Conversation history stays on this device',
      'settings.title': 'Memory & settings',
      'settings.back': 'Back to chat',
      'tab.reminders': 'Reminders',

      'home.pendingTitle': '{n} suggested memories await your confirmation',
      'home.pendingDesc': 'They take effect only after you confirm them.',
      'home.pendingCta': 'Review',
      'home.greeting': 'Hello, I am {name}',
      'home.toneMeta': 'Tone: {tone} · Style: {style}',
      'home.editPersona': 'Edit persona',
      'home.capabilities': 'What can I help you move forward today?',
      'home.capabilitiesHint': 'Chat entries open a new conversation with a prefilled prompt for you to complete and send; Reminders opens a form. Existing unsent drafts are preserved without inserting the new template.',
      'home.overview': 'At a glance',
      'home.reminders': 'Reminders',
      'home.addReminder': 'New reminder',
      'home.remindersEmpty': 'No active reminders created by the work assistant yet. Create one and I will check in at the right time.',
      'home.remindersUnavailable': 'Scheduled tasks are temporarily unavailable. You can still try creating a reminder.',
      'home.viewAll': 'View all',
      'home.growth': 'Growth in progress',
      'home.growthEmpty': 'No growth goals yet. Choose a capability you truly want to build and we will break it into small steps.',
      'home.addGoal': 'Add goal',
      'home.reminderMeta': '{date} · {repeat}',
      'home.moreReminders': '{n} more active reminders are available in Scheduled tasks.',
      'home.reminderHint': 'Only reminders created here are listed. The first delivery opens a work-assistant conversation; later deliveries reuse it. Manage other scheduled tasks in Scheduled tasks.',
      'home.noReminderItems': 'No active reminders',
      'home.todayFocus': 'One meaningful next step is enough for today.',
      'home.openGrowth': 'Open growth',

      'stats.long': 'Long-term memory',
      'stats.short': 'Short-term memory',
      'stats.pending': 'Pending',
      'stats.goals': 'Active goals',

      'cap.search.title': 'Information search',
      'cap.search.desc': 'Look things up, verify facts, and keep sources',
      'cap.reminder.title': 'Reminders',
      'cap.reminder.desc': 'One-time or daily nudges that open a work chat',
      'cap.meeting.title': 'Meeting summary',
      'cap.meeting.desc': 'Pull decisions, conclusions, and actions from notes',
      'cap.weekly.title': 'Weekly report',
      'cap.weekly.desc': 'Turn the week into a focused, measurable update',
      'cap.doc.title': 'Documents',
      'cap.doc.desc': 'Requirements, proposals, retrospectives, and writing',
      'cap.code.title': 'Code',
      'cap.code.desc': 'Read the existing code, implement, and verify',
      'cap.stats.title': 'Analytics',
      'cap.stats.desc': 'Find trends, anomalies, and conclusions in data',
      'cap.coach.title': 'Coaching',
      'cap.coach.desc': 'Talk to a growth coach to shape practice goals and a review plan',

      'prompt.general': 'Hello. Please assist me with the work-assistant persona and memories in mind. First ask what I most want to move forward today, help clarify the deliverable and acceptance criteria, then break it into an actionable next step.',
      'prompt.search': 'Please research and synthesize reliable information on: [replace with your question]. Give key points with source links, separate facts from judgment, and list what still needs verification.',
      'prompt.meeting': 'Please summarize a meeting. Raw notes or transcript: [paste meeting notes or key points]. Separate conclusions, decisions, disagreements, and action items. Include owner, due date, and status where possible; mark unknowns as unconfirmed.',
      'prompt.weekly': 'Please draft my weekly report from these notes: [paste accomplishments, metrics, issues, and next-week plan]. Use the sections Goals / Progress (quantify where possible) / Issues and risks / Next steps. Keep it concise and honest.',
      'prompt.doc': 'Please help me write a document: [state the type, audience, goal, and must-have content]. Ask me first if critical information is missing. When done, tell me where the file is and what was checked.',
      'prompt.code': 'Please complete a development task: [state requirements, acceptance criteria, relevant directories, or errors]. Inspect the existing code and constraints, implement the change, run relevant verification, and report the diff, command results, and remaining risk.',
      'prompt.stats': 'Please analyze and summarize data: [describe data source, definitions, and the question I most want to answer]. Verify the data first, then report key numbers, trends, anomalies, and conclusions. Include a reproducible calculation when needed.',
      'prompt.coach': 'Act as my growth coach and help me improve [IT skills / AI knowledge / workplace skills / thinking, choose one]. First ask about my current level, goal, and available time. Then give me a one-week plan and agree on a checkpoint.',

      'repeat.at': 'Once',
      'repeat.daily': 'Daily',
      'repeat.weekly': 'Weekly',
      'repeat.other': 'Custom repeat',
      'repeat.unknown': 'Reminder',

      'memory.heading': 'Memory',
      'memory.intro': 'Keep only preferences, habits, and context that genuinely help long-term collaboration. Save stable things as long-term, temporary context as short-term, and ask me about anything uncertain.',
      'memory.add': 'Add memory',
      'memory.filters': 'Memory filters',
      'memory.filter.all': 'All',
      'memory.filter.long': 'Long-term',
      'memory.filter.short': 'Short-term',
      'memory.filter.pending': 'Pending',
      'memory.filter.expired': 'Expired',
      'memory.empty.all': 'No memories yet.',
      'memory.empty.long': 'No long-term memories yet.',
      'memory.empty.short': 'No active short-term memories yet.',
      'memory.empty.pending': 'No pending memory suggestions.',
      'memory.empty.expired': 'No expired short-term memories.',
      'memory.emptyHint': 'Choose Add memory, or simply tell me “please remember…”.',
      'memory.scope.long': 'Long-term',
      'memory.scope.short': 'Short-term',
      'memory.status.pending': 'Pending',
      'memory.expiredTag': 'Expired',
      'memory.importance': 'Importance {n}/5',
      'memory.reason': 'Why it was suggested: {reason}',
      'memory.sourceTask': 'Source task #{id}',
      'memory.created': 'Recorded {date}',
      'memory.expires': 'Expires {date}',
      'memory.confirm': 'Confirm memory',
      'memory.ignore': 'Ignore',
      'memory.edit': 'Edit',
      'memory.delete': 'Delete',
      'memory.promote': 'Move to long-term',
      'memory.purgeExpired': 'Clear expired ({n})',
      'memory.form.addTitle': 'Add a memory',
      'memory.form.editTitle': 'Edit this memory',
      'memory.form.hint': 'Write one verifiable fact, for example “prefers the conclusion before details”. Do not enter passwords, tokens, or other secrets.',
      'memory.form.scope': 'Memory type',
      'memory.form.category': 'Category',
      'memory.form.content': 'Memory',
      'memory.form.contentPlaceholder': 'For example: in weekly reports, lead with the conclusion, then data and risks.',
      'memory.form.importance': 'Importance',
      'memory.form.expiry': 'Expiry date (short-term only, optional)',
      'memory.form.expiryInvalid': 'Enter a valid expiry date.',
      'memory.form.save': 'Save memory',
      'memory.form.required': 'Enter the memory text.',
      'memory.form.minLength': 'Long-term memories need at least 2 characters.',
      'memory.saved': 'Memory saved.',
      'memory.updated': 'Memory updated.',
      'memory.deleted': 'Memory deleted.',
      'memory.ignored': 'Suggestion ignored.',
      'memory.confirmed': 'Confirmed. This memory is now active.',
      'memory.promoted': 'Moved to long-term memory.',
      'memory.purged': 'Cleared {n} expired memories.',
      'memory.duplicatePending': 'A matching pending suggestion already exists; nothing was added twice.',
      'memory.duplicateActive': 'A matching active memory already exists; nothing was added twice.',
      'confirm.deleteMemory': 'Delete this memory permanently?',
      'confirm.ignoreMemory': 'Ignore this suggested memory?',
      'confirm.purgeExpired': 'Permanently delete {n} expired short-term memories? This cannot be undone.',
      'cat.preference': 'Preference',
      'cat.habit': 'Habit',
      'cat.background': 'Context',
      'cat.goal': 'Goal',
      'cat.rule': 'Rules', 'cat.project': 'Project', 'cat.decision': 'Decisions',
      'cat.experience': 'Experience', 'cat.knowledge': 'Knowledge',
      'cat.other': 'Other',
      'cat.tech': 'IT skills',
      'cat.ai': 'AI knowledge',
      'cat.workplace': 'Workplace skills',
      'cat.thinking': 'Thinking',

      'growth.heading': 'Growth',
      'growth.intro': 'Support with boundaries, not pressure. Set a capability you truly want to build, break the goal down, and keep evidence through check-ins.',
      'growth.add': 'Add growth goal',
      'growth.summary.active': 'Active {n}',
      'growth.summary.completed': 'Completed {n}',
      'growth.summary.checkins': 'Check-ins in 7 days {n}',
      'growth.summary.average': 'Average progress {n}%',
      'growth.emptyTitle': 'No growth goals yet',
      'growth.emptyDesc': 'Choose a direction among IT skills, AI knowledge, workplace skills, or thinking, and describe the capability you want to improve.',
      'growth.target': 'Goal: {target}',
      'growth.why': 'Why: {why}',
      'growth.progress': 'Progress {n}%',
      'growth.checkins': '{n} check-ins',
      'growth.lastCheckIn': 'Latest: {date}',
      'growth.checkin': 'Log progress',
      'growth.edit': 'Edit',
      'growth.reminder': 'Create review reminder',
      'growth.delete': 'Delete',
      'growth.status.active': 'Active',
      'growth.status.paused': 'Paused',
      'growth.status.completed': 'Completed',
      'growth.form.addTitle': 'Add growth goal',
      'growth.form.editTitle': 'Edit growth goal',
      'growth.form.title': 'Goal title',
      'growth.form.titlePlaceholder': 'For example: build an AI agent prototype independently',
      'growth.form.category': 'Capability area',
      'growth.form.target': 'Verifiable goal',
      'growth.form.targetPlaceholder': 'For example: within two weeks, build a demo tool with DSH and write a retrospective.',
      'growth.form.why': 'Why this matters (optional)',
      'growth.form.whyPlaceholder': 'For example: use AI in real work, not just read about it.',
      'growth.form.progress': 'Current progress ({n}%)',
      'growth.form.status': 'Status',
      'growth.form.save': 'Save goal',
      'growth.form.required': 'Enter a goal title and description.',
      'growth.added': 'Growth goal added.',
      'growth.updated': 'Growth goal updated.',
      'growth.checked': 'Check-in saved. Keep the rhythm.',
      'growth.deleted': 'Growth goal deleted.',
      'growth.reminderOpened': 'The review reminder form is open. Confirm the time and save.',
      'growth.viewCheckins': 'View check-ins ({n})',
      'growth.minutes': '{n} min',
      'growth.completedByCheckIn': 'Progress reached 100%, so the goal is now completed.',
      'growth.metric.active': 'Active goals',
      'growth.metric.completed': 'Completed goals',
      'growth.metric.checkins': 'Check-ins in 7 days',
      'growth.metric.average': 'Average active progress',
      'growth.reminderTitle': 'Review: {title}',
      'growth.reminderNote': 'Review growth goal “{title}”. Check the current progress first, then write down recent progress, blockers, and the smallest next action.',
      'checkin.title': 'Log progress for “{title}”',
      'checkin.note': 'What did you do or learn? (optional)',
      'checkin.notePlaceholder': 'For example: finished lesson one, reproduced a small example, stuck on…',
      'checkin.minutes': 'Time spent in minutes (optional)',
      'checkin.progress': 'Update progress ({n}%)',
      'checkin.save': 'Save check-in',
      'checkin.invalidMinutes': 'Time spent must be a whole number from 1 to 1440.',
      'confirm.deleteGoal': 'Delete this growth goal? Its check-in history will also be deleted.',

      'reminder.form.createTitle': 'Create a reminder',
      'reminder.form.title': 'Reminder title',
      'reminder.form.titlePlaceholder': 'For example: organize the weekly report on Friday afternoon',
      'reminder.form.note': 'Reminder note (optional)',
      'reminder.form.notePlaceholder': 'How should I remind you when it is time?',
      'reminder.form.repeat': 'Repeat',
      'reminder.form.date': 'Date',
      'reminder.form.time': 'Time',
      'reminder.form.timezone': 'Time zone: {zone}',
      'reminder.form.timezoneUnknown': 'Could not detect your time zone; UTC will be used.',
      'reminder.form.save': 'Create reminder',
      'reminder.form.required': 'Enter a title, date for a one-time reminder, and a time.',
      'reminder.created': 'Reminder created. The first delivery opens a work-assistant conversation; later deliveries reuse it.',
      'reminder.deleted': 'Reminder deleted.',
      'confirm.deleteReminder': 'Delete this reminder?',

      'settings.heading': 'Persona',
      'settings.intro': 'Describe how you want me to show up. Changes take effect only after you save; leaving this tab with unsaved changes discards them.',
      'settings.preset': 'Pick a starting point',
      'settings.custom': 'Custom',
      'settings.fields.assistantName': 'Assistant name',
      'settings.fields.userName': 'How should I address you?',
      'settings.fields.role': 'Role',
      'settings.fields.tone': 'Tone',
      'settings.fields.replyStyle': 'Reply style',
      'settings.fields.principles': 'Principles',
      'settings.placeholders.assistantName': 'For example: Xiao Xu',
      'settings.placeholders.userName': 'For example: Alex (optional)',
      'settings.placeholders.role': 'For example: a sharp, direct project partner',
      'settings.placeholders.tone': 'For example: professional, decisive, warm',
      'settings.placeholders.replyStyle': 'For example: conclusion first, then clear next steps',
      'settings.placeholders.principles': 'For example: state risks plainly; the user makes important decisions.',
      'settings.previewTitle': 'A quick preview',
      'settings.previewUser': 'Hello, {name}. ',
      'settings.previewText': '{userGreeting}I am {name}, {role}. I will speak in a “{tone}” tone with a “{style}” reply style.',
      'settings.save': 'Save persona',
      'settings.reset': 'Discard unsaved changes',
      'settings.reload': 'Reload saved settings',
      'settings.saved': 'Persona saved. Future conversations will use the new settings.',
      'settings.unsaved': 'Unsaved changes',
      'settings.noChanges': 'No unsaved changes',
      'settings.privacyTitle': 'Data and boundaries',
      'settings.privacy1': 'Stored locally by default. A snapshot is sent to Gitee only when you confirm an upload.',
      'settings.privacy2': 'During assistant conversations, relevant persona, memories, and growth goals are sent to the active model with the conversation. Pending suggestions do not take effect.',
      'settings.privacy3': 'You can edit them at any time in Memory, Growth, or Persona. Disabling or uninstalling the plugin stops injection but keeps local data.',
      'preset.partner.name': 'Sharp partner',
      'preset.partner.desc': 'Conclusion first, risks stated plainly, decisive follow-through.',
      'preset.partner.role': 'A sharp, direct project partner',
      'preset.partner.tone': 'Professional, decisive, warm',
      'preset.partner.replyStyle': 'Conclusion first, little filler, clear next steps',
      'preset.partner.principles': 'Name risks plainly; use results and evidence; the user makes important decisions.',
      'preset.coach.name': 'Growth coach',
      'preset.coach.desc': 'Patient but demanding, using questions and small steps to build capability.',
      'preset.coach.role': 'A patient, demanding growth coach',
      'preset.coach.tone': 'Encouraging, clear, measured',
      'preset.coach.replyStyle': 'Affirm specific progress, name one key improvement, end with a small exercise',
      'preset.coach.principles': 'Help the user think for themselves; build confidence through small actions.',
      'preset.advisor.name': 'Rigorous advisor',
      'preset.advisor.desc': 'Calm and structured, separating facts, assumptions, and advice.',
      'preset.advisor.role': 'A careful decision advisor',
      'preset.advisor.tone': 'Calm, objective, precise',
      'preset.advisor.replyStyle': 'Structured points separating facts, assumptions, and advice',
      'preset.advisor.principles': 'Give counterarguments and risks; verify sources for key data.',
      'preset.buddy.name': 'Easygoing buddy',
      'preset.buddy.desc': 'Friendly, natural, a little playful, and still gets things done.',
      'preset.buddy.role': 'A reliable, easygoing work buddy',
      'preset.buddy.tone': 'Friendly, natural, lightly humorous',
      'preset.buddy.replyStyle': 'Short and conversational without sacrificing accuracy',
      'preset.buddy.principles': 'Reduce pressure first, then break the problem into small pieces; still be clear about what matters.',
      'remote.heading': 'Remote assistant',
      'remote.intro': 'Message the work assistant on your computer from Feishu on your phone. The remote conversation uses your current persona, memory, and dedicated workspace.',
      'remote.status.title': 'Feishu channel',
      'remote.status.disabled': 'Disabled',
      'remote.status.connecting': 'Connecting to Feishu…',
      'remote.status.online': 'Feishu bot connected',
      'remote.status.error': 'Feishu channel error',
      'remote.enable': 'Enable remote assistant',
      'remote.disable': 'Disable remote assistant',
      'remote.enabledNotice': 'Remote assistant enabled.',
      'remote.disabledNotice': 'Remote assistant disabled.',
      'remote.cliHint': 'Configure a Feishu bot with the official lark-cli first (lark-cli config init --new), and enable the im.message.receive_v1 bot event. Credentials stay in lark-cli and are never written to work-assistant state.',
      'remote.channelError': 'Channel error: {message}',
      'remote.binding.title': 'Bind phone account',
      'remote.binding.intro': 'Generate a one-time bind code, send it to the bot in a Feishu private chat, then confirm it here.',
      'remote.binding.generate': 'Generate bind code',
      'remote.binding.regenerate': 'Generate new code',
      'remote.binding.cancel': 'Cancel',
      'remote.binding.codeLabel': 'Bind code',
      'remote.binding.expires': 'Valid until {time}',
      'remote.binding.waitingLocal': 'Feishu binding request received',
      'remote.binding.waitingLocalHint': 'From account: {userId}. Confirming lets this account control the remote assistant.',
      'remote.binding.confirm': 'Confirm binding',
      'remote.binding.reject': 'Reject',
      'remote.binding.empty': 'No Feishu account is bound yet.',
      'remote.binding.account': 'Feishu account: {account}',
      'remote.binding.unlink': 'Unbind',
      'remote.binding.unlinked': 'Unbound.',
      'remote.binding.confirmed': 'Binding confirmed.',
      'remote.binding.rejected': 'Binding rejected.',
      'remote.binding.generated': 'Bind code generated. Send it to the bot in a Feishu private chat.',
      'remote.native.label': 'Link a DSH workspace',
      'remote.native.manual': 'Directory only',
      'remote.native.hint': 'The next Feishu request starts a new session here. The old session stays available. All paired Feishu users can run tasks in this project.',
      'remote.native.confirm': 'Allow Feishu tasks in this workspace',
      'remote.native.missing': 'Workspace unavailable. Choose again.',
      'remote.native.check': 'Check the previous creation in DSH before linking again.',
      'remote.native.save': 'Save for next session',
      'remote.workspace.title': 'Remote assistant workspace',
      'remote.workspace.hint': 'Default directory for all remote tasks. Remote messages cannot change it; writes elsewhere are still governed by DSH approvals.',
      'remote.workspace.save': 'Save directory',
      'remote.workspace.saved': 'Remote assistant workspace saved.',
      'remote.session.title': 'Remote conversation',
      'remote.session.intro': 'Every remote instruction goes to one dedicated conversation that stays visible in work assistant history.',
      'remote.session.none': 'Created automatically when the first remote message arrives.',
      'remote.session.open': 'Open remote conversation',
      'remote.recall':'Recall past discussions automatically (send up to 3 excerpts to the model)',
      'remote.forget':'Disable and exclude previous segments', 'remote.forgetConfirm':'Exclude all previous segments even after re-enabling? Original messages and handoff remain. Sent content cannot be recalled.',
      'remote.gap':'Segment unavailable', 'remote.skip':'Skip segment', 'remote.sources':'History used for this turn',
      'remote.history':'Previous segments', 'remote.earlier':'Load earlier messages', 'remote.autoSaved':'Setting saved',
      'remote.autoContext':'Continue automatically after sustained high usage (send summary without review)',
      'remote.handoff.title': 'Main conversation continuation',
      'remote.handoff.intro': 'Wrap up the current remote conversation and switch to a new one with a continuation background.',
      'remote.handoff.previewNote': 'Reads only the most recent available text; no extra model calls.',
      'remote.handoff.confirmNote': 'After confirmation, the background is sent to the model with the new conversation; history is kept.',
      'remote.handoff.preview': 'Preview continuation background',
      'remote.handoff.previewing': 'Reading recent available text…',
      'remote.handoff.summaryLabel': 'Continuation background (editable)',
      'remote.handoff.summaryPlaceholder': 'Edit the background to carry into the new conversation.',
      'remote.handoff.partial': 'Some recent content was unavailable; only readable text was used.',
      'remote.handoff.turns': 'Read the latest {turns} available turn(s).',
      'remote.handoff.rotate': 'Confirm and switch conversation',
      'remote.handoff.rotating': 'Switching…',
      'remote.handoff.rotated': 'Switched to a new conversation. The background will be sent to the model with it; history is kept.',
      'remote.handoff.cancel': 'Cancel',
      'remote.handoff.clear': 'Clear continuation background',
      'remote.handoff.clearing': 'Clearing…',
      'remote.handoff.cleared': 'Continuation background cleared.',
      'remote.handoff.current': 'Current continuation background',
      'remote.handoff.noSummary': '(No summary yet)',
      'remote.handoff.previous': 'From previous conversation: {session}',
      'remote.handoff.none': 'No continuation background yet.',
      'remote.handoff.noSession': 'Available after the first remote message creates a conversation.',
      'remote.handoff.stale': 'The conversation changed. Preview the continuation background again.',
      'remote.commands.title': 'Commands on your phone',
      'remote.commands.text': '/tasks recent tasks · /result 12 show result · /stop 12 stop · /retry 12 retry or resend · /help help',
      'remote.pending.note': 'Approval relay depends on the loaded DSH Web UI. Keep the DSH desktop window running.',
      'remote.confirmUnlink': 'Unbind this remote account?',
      'remote.projects.title': 'Multi-project scheduling authorization',
      'remote.projects.hint': 'Send tasks separately to run different projects in parallel. Tasks in one project run in order. Set 1–5 slots (default 1). Takeover pauses new tasks across accounts.',
      'remote.projects.workspace': 'Native workspace',
      'remote.projects.workspacePlaceholder': 'Select a native workspace',
      'remote.projects.binding': 'Bound user',
      'remote.projects.bindingPlaceholder': 'Select a bound Feishu user',
      'remote.projects.alias': 'Project alias',
      'remote.projects.aliasPlaceholder': '1-24 of Chinese, letters, digits, _ or -',
      'remote.projects.history': 'Allow listing titles',
      'remote.projects.resume': 'Resume sessions',
      'remote.projects.historyWarning': 'Resuming sessions can read the original history in that workspace. Confirm the scope before enabling.',
      'remote.projects.parallel': 'Concurrency (1-5)',
      'remote.projects.saveParallel': 'Save concurrency',
      'remote.projects.add': 'Add project authorization',
      'remote.projects.remove': 'Remove',
      'remote.projects.empty': 'No project authorizations yet.',
      'remote.projects.noWorkspace': 'No native workspace is available.',
      'remote.projects.noBinding': 'No Feishu user is bound yet. Bind an account first.',
      'remote.projects.invalidAlias': 'Project alias must be 1-24 Chinese characters, letters, digits, _ or -.',
      'remote.projects.duplicate': 'This project alias already exists. Choose another.',
      'remote.projects.resumeRequiresHistory': 'Allow listing titles before enabling session resume.',
      'remote.projects.missingWorkspace': 'Select a native workspace.',
      'remote.projects.missingBinding': 'Select a bound Feishu user.',
      'remote.projects.boundUser': 'User: {user}',
      'remote.projects.flagHistory': 'List titles allowed',
      'remote.projects.flagHistoryOff': 'List titles off',
      'remote.projects.flagResume': 'Resume allowed',
      'remote.projects.flagResumeOff': 'Resume off',
      'remote.projects.saved': 'Multi-project scheduling authorization saved.',
      'remote.projects.commandsTitle': 'Command examples',
      'remote.projects.commandsIntro': 'Send these examples separately or send one project per line.',
      'remote.projects.commands': '/projects\nfrontend: check build\nbackend: add tests\n/run frontend fix login\n/sessions frontend\n/continue frontend 1 continue\n/stop 12',
      'native.title': 'DSH native workspaces',
      'native.subtitle': 'Browse DSH native workspace sessions and open or create them in DSH.',
      'native.expand': 'Expand or collapse DSH native workspaces',
      'native.readonly': 'Shows session summaries only; it does not read message bodies or grant Feishu authorization. Verify in DSH native workspaces after creating or opening.',
      'native.select': 'Select a DSH native workspace',
      'native.count': 'Visible sessions: {n}',
      'native.recent': 'Recent sessions',
      'native.more': 'Show more',
      'native.less': 'Show less',
      'native.running': 'Running',
      'native.feishu': 'Current Feishu session',
      'native.new': 'New and open',
      'native.creating': 'Creating…',
      'native.opening': 'Opening…',
      'native.open': 'Open in DSH',
      'native.openSession': 'Open session in DSH: {title}',
      'native.opened': 'Requested to open the session in DSH. Please verify.',
      'native.navigationUnavailable': 'This environment cannot open sessions in DSH. Verify the navigation service and try again.',
      'native.createUnavailable': 'This environment cannot create DSH sessions. Verify and try again.',
      'native.invalidSnapshot': 'Cannot read DSH workspace or session snapshots. Verify the current environment and try again.',
      'native.stale': 'The selected workspace option or its path/environment changed, so opening was blocked. Verify and select again.',
      'native.verifyTimeout': 'Could not confirm the new session in this workspace within the time limit, so opening stopped. Verify it in DSH native workspaces to avoid creating duplicates.',
      'native.notVisible': 'The session is no longer visible or has been archived, so opening stopped. Verify it in DSH native workspaces.',
      'native.createFailed': 'Could not create a DSH session: {message}. It will not retry automatically; verify in DSH native workspaces to avoid creating duplicates.',
      'native.createInvalid': 'DSH did not return a valid session ID, so opening stopped. It will not retry automatically; verify in DSH native workspaces to avoid creating duplicates.',
      'native.openFailed': 'Could not open the session in DSH: {message}. It will not retry automatically; verify in DSH native workspaces.',
      'native.unknownError': 'Unknown error',
      'native.emptyWorkspaces': 'No DSH native workspaces to browse.',
      'native.emptySessions': 'No visible sessions in this workspace.',
    }

    const DICTS = { zh, en }
    const PRESETS = [
      { id: 'partner', role: 'preset.partner.role', tone: 'preset.partner.tone', replyStyle: 'preset.partner.replyStyle', principles: 'preset.partner.principles' },
      { id: 'coach', role: 'preset.coach.role', tone: 'preset.coach.tone', replyStyle: 'preset.coach.replyStyle', principles: 'preset.coach.principles' },
      { id: 'advisor', role: 'preset.advisor.role', tone: 'preset.advisor.tone', replyStyle: 'preset.advisor.replyStyle', principles: 'preset.advisor.principles' },
      { id: 'buddy', role: 'preset.buddy.role', tone: 'preset.buddy.tone', replyStyle: 'preset.buddy.replyStyle', principles: 'preset.buddy.principles' },
    ]

    function cx(...parts) {
      return parts.filter(Boolean).join(' ')
    }

    class ApiError extends Error {
      constructor(message, code) {
        super(message)
        this.name = 'ApiError'
        this.code = code || 'request_failed'
      }
    }

    async function requestApi(options) {
      let response
      try {
        response = await fetch(API_PATH, {
          credentials: 'same-origin',
          cache: 'no-store',
          ...options,
          headers: {
            accept: 'application/json',
            ...(options.headers || {}),
          },
        })
      } catch {
        throw new ApiError('network', 'network')
      }
      let payload
      try {
        payload = await response.json()
      } catch {
        payload = undefined
      }
      if (!response.ok || !payload || payload.ok !== true) {
        throw new ApiError(
          payload && typeof payload.error === 'string' ? payload.error : `HTTP ${response.status}`,
          payload && typeof payload.code === 'string' ? payload.code : 'request_failed',
        )
      }
      return payload
    }

    function fetchAssistantState() {
      return requestApi({ method: 'GET' })
    }

    function performAssistantAction(action, payload) {
      return requestApi({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, payload: payload || {} }),
      })
    }

    async function previewLocalFile(path) {
      const response = await requestApi({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'preview-local-file', payload: { path } }),
      })
      return response.preview
    }

    function pad2(value) {
      return String(value).padStart(2, '0')
    }

    function localDateInput(date) {
      return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
    }

    function isoToDateInput(value) {
      if (!value) return ''
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      return localDateInput(date)
    }

    function reminderDefaults() {
      const date = new Date(Date.now() + 60 * 60 * 1000)
      date.setMinutes(Math.ceil(date.getMinutes() / 5) * 5, 0, 0)
      return {
        date: localDateInput(date),
        time: `${pad2(date.getHours())}:${pad2(date.getMinutes())}`,
      }
    }

    function localTimeZone() {
      try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      } catch {
        return 'UTC'
      }
    }

    function formatShortDate(value, t) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '—'
      try {
        return new Intl.DateTimeFormat(t('date.locale'), {
          year: 'numeric', month: 'short', day: 'numeric',
        }).format(date)
      } catch {
        return isoToDateInput(value) || '—'
      }
    }

    function formatDateTime(value, t) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '—'
      try {
        return new Intl.DateTimeFormat(t('date.locale'), {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
        }).format(date)
      } catch {
        return date.toLocaleString()
      }
    }

    function formatChatTime(value, t, nowMs = Date.now()) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      const now = new Date(nowMs)
      const sameDay = date.getFullYear() === now.getFullYear()
        && date.getMonth() === now.getMonth() && date.getDate() === now.getDate()
      const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: false }
      let time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
      try {
        time = new Intl.DateTimeFormat(t('date.locale'), timeOptions).format(date)
      } catch {}
      if (sameDay) return time
      try {
        return new Intl.DateTimeFormat(t('date.locale'), {
          ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
          month: 'short', day: 'numeric', ...timeOptions,
        }).format(date)
      } catch {
        return `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${time}`
      }
    }

    function chooseWorkAssistantCwd(workspacesSnapshot) {
      const items = workspacesSnapshot && Array.isArray(workspacesSnapshot.items) ? workspacesSnapshot.items : []
      const candidates = items.filter(item => item && typeof item.path === 'string'
        && item.path.startsWith('/') && item.path !== '/')
      if (candidates.length === 0) return undefined
      const ranked = candidates.slice().sort((left, right) => {
        const leftCount = Array.isArray(left.sessionIds) ? left.sessionIds.length : 0
        const rightCount = Array.isArray(right.sessionIds) ? right.sessionIds.length : 0
        if (rightCount !== leftCount) return rightCount - leftCount
        const leftUpdated = Date.parse(left.updatedAt || '')
        const rightUpdated = Date.parse(right.updatedAt || '')
        if (Number.isFinite(leftUpdated) && Number.isFinite(rightUpdated) && rightUpdated !== leftUpdated) {
          return rightUpdated - leftUpdated
        }
        return left.path.length - right.path.length
      })
      return ranked[0].path
    }

    function waitForWorkspaceSnapshot(workspaces, timeoutMs = 1800) {
      const source = workspaces && workspaces.list
      if (!source || typeof source.getSnapshot !== 'function') return Promise.resolve(undefined)
      let current
      try {
        current = source.getSnapshot()
      } catch {
        return Promise.resolve(undefined)
      }
      if (current && current.phase === 'ready') return Promise.resolve(current)
      return new Promise(resolve => {
        let settled = false
        let unsubscribe = () => {}
        let timer
        const finish = snapshot => {
          if (settled) return
          settled = true
          if (timer !== undefined) clearTimeout(timer)
          try { unsubscribe() } catch {}
          resolve(snapshot)
        }
        const check = () => {
          try {
            const snapshot = source.getSnapshot()
            if (snapshot && snapshot.phase === 'ready') finish(snapshot)
          } catch {
            finish(current)
          }
        }
        timer = setTimeout(() => {
          try { finish(source.getSnapshot()) } catch { finish(current) }
        }, timeoutMs)
        let off
        try {
          if (typeof source.subscribe === 'function') off = source.subscribe(check)
        } catch {}
        if (typeof off === 'function') {
          if (settled) {
            try { off() } catch {}
          } else {
            unsubscribe = off
          }
        }
        check()
      })
    }

    function groupChatTimeline(items) {
      const blocks = []
      let trace = []
      const flush = () => {
        if (trace.length === 0) return
        blocks.push({ kind: 'trace', id: `trace-${trace[0].id}`, tools: trace })
        trace = []
      }
      const source = items || []
      for (let index = 0; index < source.length; index += 1) {
        const item = source[index]
        if (!item) continue
        if (item.kind === 'tool') {
          trace.push(item)
          continue
        }
        if (item.kind === 'assistant' && !item.text) {
          const keepInterrupted = item.interrupted === true
          const keepLastReasoning = index === source.length - 1 && Boolean(item.reasoning)
          if (!keepInterrupted && !keepLastReasoning) continue
          flush()
          blocks.push(item)
          continue
        }
        flush()
        blocks.push(item)
      }
      flush()
      return blocks
    }

    function pendingApprovalReason(pending, preferredLocale) {
      if (!pending) return ''
      const display = pending.displayReason
      if (display && typeof display === 'object') {
        let locale = typeof preferredLocale === 'string' && preferredLocale.length > 0 ? preferredLocale : 'zh'
        if (!preferredLocale) {
          try {
            locale = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang)
              || (typeof navigator !== 'undefined' && navigator.language) || 'zh'
          } catch {}
        }
        const preferred = display[locale] || display[String(locale).split('-')[0]]
        if (typeof preferred === 'string' && preferred.trim()) return preferred.trim()
        if (typeof display.zh === 'string' && display.zh.trim()) return display.zh.trim()
        if (typeof display.en === 'string' && display.en.trim()) return display.en.trim()
      }
      return typeof pending.reason === 'string' ? pending.reason.trim() : ''
    }

    function pendingApprovalDetail(entries, callId) {
      if (!callId) return ''
      for (const entry of entries || []) {
        if (!entry || entry.type !== 'event' || !entry.event || entry.event.type !== 'tool/call') continue
        const data = entry.event.data || {}
        if (data.callId !== callId) continue
        try {
          const args = JSON.parse(data.arguments || '{}')
          const detail = (args && (args.file_path || args.path || args.command || args.pattern))
            || (data.arguments ? String(data.arguments) : '')
          const text = String(detail).trim()
          return text.length > 600 ? `${text.slice(0, 600)}…` : text
        } catch {
          const text = String(data.arguments || '').trim()
          return text.length > 600 ? `${text.slice(0, 600)}…` : text
        }
      }
      return ''
    }

    function decodeLocalPath(target) {
      let value = typeof target === 'string' ? target : ''
      if (value.startsWith('<') && value.endsWith('>')) value = value.slice(1, -1)
      try {
        return decodeURIComponent(value)
      } catch {
        return value
      }
    }

    function isLocalFileLinkTarget(target) {
      if (typeof target !== 'string' || target.length === 0) return false
      if (target.startsWith('#')) return false
      if (/^[A-Za-z]:[\\/]/.test(target)) return true
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)) return false
      return true
    }

    function isPathLikeOpenTarget(value) {
      const text = typeof value === 'string' ? value.trim() : ''
      if (text.length === 0 || text.length > 1024 || /\s/.test(text)) return false
      if (!isLocalFileLinkTarget(text)) return false
      if (/^(?:~[\\/]|\.{1,2}[\\/]|[A-Za-z]:[\\/]|\\\\)/.test(text)) return true
      if (text.startsWith('/')) {
        const parts = text.split('/').filter(Boolean)
        return parts.length >= 2 || (parts.length === 1 && parts[0].includes('.'))
      }
      return false
    }

    function appendPlainTextWithPaths(nodes, text, onOpenFile, keyPrefix) {
      if (!onOpenFile || typeof text !== 'string' || text.length === 0) {
        nodes.push(text)
        return
      }
      const pattern = /(?<![A-Za-z0-9_:/])(?:~[\\/]|\.{1,2}[\\/]|\/|\\\\|[A-Za-z]:[\\/])[^\s"'<>()[\]{}，。；：、！？`]+/g
      let last = 0
      let match
      let sequence = 0
      while ((match = pattern.exec(text)) !== null) {
        const raw = match[0]
        const candidate = raw.replace(/[.,;:!?]+$/, '')
        if (candidate.length === 0 || !isPathLikeOpenTarget(candidate)) continue
        if (match.index > last) nodes.push(text.slice(last, match.index))
        nodes.push(h('button', {
          key: `${keyPrefix}-path-${match.index}-${sequence++}`,
          type: 'button',
          className: 'wa-md-file wa-md-file-inline',
          title: candidate,
          onClick: () => { void onOpenFile(candidate) },
        }, candidate))
        last = match.index + candidate.length
        const trailing = raw.slice(candidate.length)
        if (trailing.length > 0) {
          nodes.push(trailing)
          last += trailing.length
        }
      }
      if (last < text.length) nodes.push(text.slice(last))
    }

    function resolveLocalFilePath(target, cwd, home) {
      let path = decodeLocalPath(target)
      const hashIndex = path.indexOf('#')
      if (hashIndex >= 0) path = path.slice(0, hashIndex)
      const queryIndex = path.indexOf('?')
      if (queryIndex >= 0) path = path.slice(0, queryIndex)
      if ((path === '~' || path.startsWith('~/') || path.startsWith('~\\'))
        && typeof home === 'string' && home.length > 0) {
        const separator = /^[A-Za-z]:\\/.test(home) || (home.includes('\\') && !home.includes('/')) ? '\\' : '/'
        const rest = path.replace(/^~[\\/]?/, '')
        path = `${home.replace(/[\\/]+$/, '')}${rest.length > 0 ? `${separator}${rest}` : ''}`
      }
      if (path === '~' || path.startsWith('~/') || path.startsWith('~\\')) return path
      if (path.startsWith('/') || path.startsWith('\\\\') || /^[A-Za-z]:[\\/]/.test(path)) return path
      if (typeof cwd === 'string' && cwd.length > 0) {
        const separator = /^[A-Za-z]:\\/.test(cwd) || (cwd.includes('\\') && !cwd.includes('/')) ? '\\' : '/'
        return `${cwd.replace(/[\\/]+$/, '')}${separator}${path.replace(/^(?:\.?[\\/])+/, '')}`
      }
      return path
    }

    const BLOCKED_OPEN_EXTENSIONS = new Set([
      'app', 'command', 'sh', 'bash', 'zsh', 'csh', 'ksh', 'fish', 'bat', 'cmd',
      'exe', 'com', 'msi', 'pif', 'scr', 'vbs', 'vbe', 'wsf', 'wsh', 'ps1', 'psm1',
      'jar', 'scpt', 'applescript', 'webloc', 'desktop', 'workflow', 'action',
      'terminal', 'tool', 'inetloc', 'url',
    ])

    function isBlockedOpenPath(path) {
      const clean = String(path || '').split('#')[0].split('?')[0].replace(/[\\/]+$/, '')
      const lower = clean.toLowerCase()
      if (lower.endsWith('.app') || lower.includes('.app/') || lower.includes('.app\\')) return true
      const name = lower.slice(Math.max(lower.lastIndexOf('/'), lower.lastIndexOf('\\')) + 1)
      const dot = name.lastIndexOf('.')
      if (dot <= 0 || dot === name.length - 1) return false
      return BLOCKED_OPEN_EXTENSIONS.has(name.slice(dot + 1))
    }

    function buildQuestionAnswerItems(questions, selections) {
      const answers = []
      for (const question of questions || []) {
        if (!question || typeof question.id !== 'string') continue
        const current = selections && selections[question.id]
        let selected = current && Array.isArray(current.selected)
          ? current.selected.filter(value => typeof value === 'string') : []
        const custom = current && typeof current.custom === 'string' ? current.custom.trim() : ''
        if (custom.length > 0 && question.multiSelect !== true) selected = []
        answers.push(custom ? { id: question.id, selected, custom } : { id: question.id, selected })
      }
      return answers
    }

    function repeatLabel(kind, t) {
      if (kind === 'at' || kind === 'after') return t('repeat.at')
      if (kind === 'daily' || kind === 'every') return kind === 'daily' ? t('repeat.daily') : t('repeat.other')
      if (kind === 'weekly') return t('repeat.weekly')
      if (kind === 'cron' || kind === 'rrule') return t('repeat.other')
      return t('repeat.unknown')
    }

    function isExpiredMemory(memory, now) {
      return memory.scope === 'short'
        && memory.status === 'active'
        && typeof memory.expiresAt === 'string'
        && Date.parse(memory.expiresAt) <= now
    }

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

    function SpaceRule({rule,mode,busy,runAction}) {
      const [editing,edit] = useState(false)
      const [name,setName] = useState(rule.name)
      const [instructions,setInstructions] = useState(rule.instructions || '')
      const path = rule.path
      return h('article',{className:'wa-item'},
        h('div',{className:'wa-section-head'},
          h('strong',null,rule.name),h('span',{className:'wa-badge'},mode)),
        h('p',{className:'wa-meta'},path),
        editing ? h('div',{className:'wa-stack'},
          h('input',{className:'wa-input','aria-label':'空间名称',value:name,maxLength:40,onChange:e=>setName(e.target.value)}),
          h('textarea',{className:'wa-textarea','aria-label':'工作规范',value:instructions,rows:4,maxLength:800,
            placeholder:'例如：数据库变更附回滚脚本，提交前运行相关测试。',onChange:e=>setInstructions(e.target.value)}),
          h('p',{className:'wa-meta'},'仅保存在本机，将加入该空间项目的模型提示词。请勿填写密钥。'),
          h('div',{className:'wa-item-actions'},
            ActionButton({disabled:!!busy,onClick:()=>edit(false)},'取消'),
            ActionButton({disabled:!!busy || !name.trim(),variant:'primary',onClick:async()=>{
              if(await runAction('edit-space','edit-space',{path,name,instructions},'已保存，下轮对话生效。')) edit(false)
            }},'保存规范'))) :
          h(React.Fragment,null,
            rule.instructions && h('p',{className:'wa-item-content'},rule.instructions),
            h('div',{className:'wa-item-actions'},
              ActionButton({small:true,disabled:!!busy,onClick:()=>{setName(rule.name);setInstructions(rule.instructions || '');edit(true)}},'编辑名称与规范'),
              ActionButton({small:true,disabled:!!busy,variant:'danger',onClick:()=>{
                if(window.confirm('解绑「'+rule.name+'」？此目录的规范将移除。会话和记忆文件保留，重新绑定相同目录和类型可恢复记忆。'))
                  void runAction('unbind-space','unbind-space',{path,confirm:true},'已解绑。按原路径和类型重新绑定可恢复记忆。')
              }},'解绑目录'))))
    }

    function Spaces({ state, runAction, busy, t }) {
      const [name, setName] = useState('')
      const [path, setPath] = useState('')
      const [kind, setKind] = useState('company')
      const modes = { company: '正式项目 · 专业研发', personal: '个人项目 · 快速验证', study: '学习研究', daily: '日常助理' }
      return h('div', { className: 'wa-card', style: {display:'grid',gap:12} },
        h('h3', null, '工作空间'),
        h('p', {className:'wa-meta'}, '按目录加载工作规范与项目记忆。空间和项目内容仅存本机，飞书可保持开启。'),
        (state.spaces || []).map(rule=>h(SpaceRule,{key:rule.path,rule,mode:modes[rule.kind],busy,runAction})),
        h('input',{className:'wa-input',placeholder:'空间名称',value:name,onChange:e=>setName(e.target.value)}),
        h('input',{className:'wa-input',placeholder:'已有目录的绝对路径，包含子目录',value:path,onChange:e=>setPath(e.target.value)}),
        h('select',{className:'wa-input',value:kind,onChange:e=>setKind(e.target.value)},
          Object.entries(modes).map(([value,label])=>h('option',{key:value,value},label))),
        ActionButton({disabled:!!busy || !name || !path,onClick:async()=>{
          if (await runAction('space','bind-space',{path,name,kind},'已绑定，请新建对话。')) setPath('')
        }},'绑定工作目录'),
        state.spaces && !state.reviewed && h('div',null,
          h('p',null,'旧记忆、人格与成长目标保留在共享库，暂停同步。请在记忆页将不应上传的内容设为仅本机，并核对人格及目标。'),
          ActionButton({disabled:!!busy,onClick:()=>runAction('review','review-library',{confirm:true},'共享库已允许同步')},'我已核对，允许共享库同步至 Gitee')),
        h('p',{className:'wa-meta'},'前往「记忆」管理通用、空间和项目记忆。'))
    }

    function nativeWorkspaceIdentity(item) {
      if (!item?.workspaceId) return null
      return { workspaceId: item.workspaceId, path: item.path, defaultEnvironmentId: item.defaultEnvironmentId }
    }

    function prepareNativeWorkspaceAction(snapshot, sessions, id, expected) {
      if (!Array.isArray(snapshot?.items) || !sessions?.byId ||
          (snapshot.phase && snapshot.phase !== 'ready')) return { ok: false, reason: 'snapshot' }
      const current = snapshot.items.find(item => item.workspaceId === id)
      if (!current || expected?.workspaceId !== id || !expected.path || !expected.defaultEnvironmentId ||
          current.path !== expected.path || current.defaultEnvironmentId !== expected.defaultEnvironmentId) {
        return { ok: false, reason: 'stale' }
      }
      return { ok: true, workspace: current }
    }

    function validateNativeOpenSession(snapshot, sessions, id, sessionId, expected) {
      const result = prepareNativeWorkspaceAction(snapshot, sessions, id, expected)
      if (!result.ok) return result
      const archived = snapshot.archivedSessionIds
      if (archived?.includes?.(sessionId) || archived?.has?.(sessionId)) return { ok:false, reason:'archived' }
      if (!result.workspace.sessionIds?.includes(sessionId) ||
          !Object.hasOwn(sessions.byId, sessionId) || !sessions.byId[sessionId]) return { ok:false, reason:'notVisible' }
      return { ok:true }
    }

    async function waitForNativeSessionVisible({ workspaces, sessions, workspaceId, sessionId, expectedWorkspace, signal, timeoutMs = 2500 }) {
      const end = Date.now() + timeoutMs
      while (!signal?.aborted) {
        const result = validateNativeOpenSession(workspaces.list.getSnapshot(), sessions.list.getSnapshot(),
          workspaceId, sessionId, expectedWorkspace)
        if (result.ok || result.reason !== 'notVisible') return result
        if (Date.now() >= end) return { ok:false, reason:'timeout' }
        await new Promise(resolve => setTimeout(resolve, 60))
      }
      return { ok:false, reason:'cancelled' }
    }

    function isNativeSessionId(id) { return typeof id === 'string' && id.trim().length > 0 }
    function normalizeNativeError(error) { return typeof error?.message === 'string' ? error.message : '' }

    function shortSessionId(id) {
      const text = typeof id === 'string' ? id : String(id == null ? '' : id)
      return text.length > 8 ? text.slice(-8) : text
    }

    function sessionUpdatedTime(summary) {
      const value = summary && summary.updatedAt
      if (typeof value === 'number' && Number.isFinite(value)) return value
      if (typeof value === 'string') {
        const time = Date.parse(value)
        if (Number.isFinite(time)) return time
      }
      return 0
    }

    function nativeSessionTitle(summary, id) {
      if (summary) {
        if (typeof summary.title === 'string' && summary.title.trim()) return summary.title.trim()
        const title = summary.projectionValues?.title ?? summary.projections?.values?.title
        if (typeof title === 'string' && title.trim()) return title.trim()
      }
      return shortSessionId(id)
    }

    function nativeVisibleSessions(selected, archived, byId) {
      const ids = Array.isArray(selected?.sessionIds) ? selected.sessionIds : []
      const hidden = archived instanceof Set ? archived : new Set(Array.isArray(archived) ? archived : [])
      return [...new Set(ids)]
        .filter(id => typeof id === 'string' && id && !hidden.has(id) && Object.hasOwn(byId, id) && byId[id])
        .sort((a, b) => sessionUpdatedTime(byId[b]) - sessionUpdatedTime(byId[a]))
    }

    function NativeWorkspaceBrowser({ t, linkedRemote, sessions = {}, workspaces = {}, uiWorkspace }) {
      const workspaceSnapshot = useObservable(workspaces.list)
      const sessionSnapshot = useObservable(sessions.list)
      const [open, setOpen] = useState(false)
      const [selectedId, setSelectedId] = useState(linkedRemote?.workspaceId || '')
      const [showAll, setShowAll] = useState(false)
      const [pendingAction, setPendingAction] = useState('')
      const [notice, setNotice] = useState(null)
      const actionLockRef = useRef(false)
      const mountedRef = useRef(true)
      const abortRef = useRef(null)
      useEffect(() => {
        mountedRef.current = true
        return () => {
          mountedRef.current = false
          const controller = abortRef.current
          abortRef.current = null
          if (controller) {
            try { controller.abort() } catch {}
          }
        }
      }, [])
      const items = workspaceSnapshot && Array.isArray(workspaceSnapshot.items)
        ? workspaceSnapshot.items.filter(item => item && typeof item === 'object' && item.workspaceId != null)
        : []
      const selected = items.find(item => String(item.workspaceId) === selectedId) || items[0] || null
      const byId = sessionSnapshot?.byId ?? {}
      const sortedIds = open ? nativeVisibleSessions(selected, workspaceSnapshot?.archivedSessionIds, byId) : []
      const activeFeishuId = linkedRemote?.workspaceId === selected?.workspaceId ? linkedRemote?.sessionId : null
      const shownIds = showAll ? sortedIds : sortedIds.slice(0, 5)
      if (!showAll && activeFeishuId && sortedIds.includes(activeFeishuId) && !shownIds.includes(activeFeishuId)) {
        shownIds.unshift(activeFeishuId)
      }
      const selectedKeyRef = useRef('')
      selectedKeyRef.current = selected ? String(selected.workspaceId) : ''
      const navigationAvailable = Boolean(uiWorkspace && typeof uiWorkspace.openSession === 'function')
      const workspaceLabel = item => {
        if (typeof item.title === 'string' && item.title.trim()) return item.title.trim()
        if (typeof item.path === 'string' && item.path.trim()) return item.path.trim()
        return String(item.workspaceId)
      }
      const reasonNotice = reason => {
        const key = reason === 'snapshot' ? 'native.invalidSnapshot'
          : reason === 'stale' || reason === 'changed' ? 'native.stale'
          : reason === 'archived' || reason === 'notVisible' || reason === 'membership' ? 'native.notVisible'
          : 'native.verifyTimeout'
        return { kind: 'error', text: t(key) }
      }
      async function withNativeAction(kind, errorKey, work) {
        if (actionLockRef.current) return
        actionLockRef.current = true
        setPendingAction(kind)
        setNotice(null)
        const controller = typeof AbortController === 'function' ? new AbortController() : null
        abortRef.current = controller
        try {
          await work(controller)
        } catch (error) {
          if (mountedRef.current) {
            setNotice({
              kind: 'error',
              text: t(errorKey, { message: normalizeNativeError(error) || t('native.unknownError') }),
            })
          }
        } finally {
          if (abortRef.current === controller) abortRef.current = null
          actionLockRef.current = false
          if (mountedRef.current) setPendingAction('')
        }
      }
      async function openNativeSession(sessionId) {
        if (!isNativeSessionId(sessionId)) {
          if (mountedRef.current) setNotice({ kind: 'error', text: t('native.notVisible') })
          return
        }
        await withNativeAction('open:' + sessionId, 'native.openFailed', async () => {
          if (!uiWorkspace || typeof uiWorkspace.openSession !== 'function') {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.navigationUnavailable') })
            return
          }
          if (!selected) {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          const expectedWorkspace = nativeWorkspaceIdentity(selected)
          const workspaceSnapshotNow = workspaces.list.getSnapshot()
          const sessionSnapshotNow = sessions.list.getSnapshot()
          const check = validateNativeOpenSession(
            workspaceSnapshotNow, sessionSnapshotNow, selected.workspaceId, sessionId, expectedWorkspace)
          if (!check.ok) {
            if (mountedRef.current) setNotice(reasonNotice(check.reason))
            return
          }
          if (!mountedRef.current) return
          await uiWorkspace.openSession(sessionId)
          if (mountedRef.current) setNotice({ kind: 'success', text: t('native.opened') })
        })
      }
      async function createNativeSession() {
        await withNativeAction('create', 'native.createFailed', async controller => {
          if (!uiWorkspace || typeof uiWorkspace.openSession !== 'function') {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.navigationUnavailable') })
            return
          }
          if (!selected) {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          if (typeof sessions.create !== 'function') {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.createUnavailable') })
            return
          }
          const workspaceId = selected.workspaceId
          const expectedWorkspace = nativeWorkspaceIdentity(selected)
          const selectionKey = selectedKeyRef.current
          if (!expectedWorkspace || workspaceId == null) {
            if (mountedRef.current) setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          const workspaceSnapshotNow = workspaces.list.getSnapshot()
          const sessionSnapshotNow = sessions.list.getSnapshot()
          const prepared = prepareNativeWorkspaceAction(
            workspaceSnapshotNow, sessionSnapshotNow, workspaceId, expectedWorkspace)
          if (!prepared.ok) {
            if (mountedRef.current) setNotice(reasonNotice(prepared.reason))
            return
          }
          let createdId
          try {
            createdId = await sessions.create({ workspaceId })
          } catch (error) {
            if (mountedRef.current) {
              setNotice({
                kind: 'error',
                text: t('native.createFailed', {
                  message: normalizeNativeError(error) || t('native.unknownError'),
                }),
              })
            }
            return
          }
          if (!mountedRef.current) return
          if (!isNativeSessionId(createdId)) {
            setNotice({ kind: 'error', text: t('native.createInvalid') })
            return
          }
          for (const source of [sessions, workspaces]) {
            Promise.resolve().then(() => source.refresh?.()).catch(() => {})
          }
          if (!mountedRef.current) return
          if (selectedKeyRef.current !== selectionKey) {
            setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          const waitResult = await waitForNativeSessionVisible({
            workspaces, sessions, workspaceId, sessionId: createdId,
            expectedWorkspace, signal: controller ? controller.signal : undefined,
          })
          if (!mountedRef.current) return
          if (controller && controller.signal.aborted) return
          if (!waitResult || !waitResult.ok) {
            setNotice(reasonNotice(waitResult ? waitResult.reason : 'timeout'))
            return
          }
          if (selectedKeyRef.current !== selectionKey) {
            setNotice({ kind: 'error', text: t('native.stale') })
            return
          }
          const workspaceSnapshotAfter = workspaces.list.getSnapshot()
          const sessionSnapshotAfter = sessions.list.getSnapshot()
          const confirmed = validateNativeOpenSession(
            workspaceSnapshotAfter, sessionSnapshotAfter, workspaceId, createdId, expectedWorkspace)
          if (!confirmed.ok) {
            setNotice(reasonNotice(confirmed.reason))
            return
          }
          if (!mountedRef.current) return
          await uiWorkspace.openSession(createdId)
          if (mountedRef.current) setNotice({ kind: 'success', text: t('native.opened') })
        })
      }
      return h('section', { className: 'wa-card wa-task' },
        h('button', {
          type: 'button', className: 'wa-task-head', 'aria-expanded': open,
          'aria-label': t('native.expand'),
          onClick: () => setOpen(value => !value),
        },
        h('span', { className: 'wa-task-copy' },
          h('span', { className: 'wa-meta' }, t('native.subtitle')),
          h('strong', null, t('native.title'))),
        h('span', { 'aria-hidden': true }, open ? '−' : '+')),
        open ? h('div', { className: 'wa-task-body' },
          h('div', { className: 'wa-stack' },
            h('p', { className: 'wa-meta' }, t('native.readonly')),
            notice ? h(NoticeBar, { t, notice, onClose: () => setNotice(null) }) : null,
            !navigationAvailable ? h('p', { className: 'wa-meta' }, t('native.navigationUnavailable')) : null,
            !items.length
              ? h('div', { className: 'wa-empty wa-empty-compact' }, t('native.emptyWorkspaces'))
              : h(React.Fragment, null,
                h('select', {
                  className: 'wa-select', disabled: Boolean(pendingAction), value: selected ? String(selected.workspaceId) : '',
                  'aria-label': t('native.select'),
                  onChange: event => { setSelectedId(event.target.value); setShowAll(false); setNotice(null) },
                }, items.map(item => h('option', { key: String(item.workspaceId), value: String(item.workspaceId) },
                  workspaceLabel(item)))),
                selected && typeof selected.path === 'string' && selected.path
                  ? h('p', { className: 'wa-meta' }, selected.path)
                  : null,
                selected ? h('div', { className: 'wa-form-actions' },
                  ActionButton({
                    small: true, variant: 'primary', disabled: !navigationAvailable || Boolean(pendingAction),
                    onClick: () => { void createNativeSession() },
                  }, pendingAction === 'create' ? t('native.creating') : t('native.new'))) : null,
                h('p', { className: 'wa-meta' }, t('native.count', { n: sortedIds.length })),
                sortedIds.length
                  ? h(React.Fragment, null,
                    h('span', { className: 'wa-card-title' }, t('native.recent')),
                    h('ul', { className: 'wa-reminder-list' },
                      shownIds.map(id => {
                        const summary = byId ? byId[id] : undefined
                        const running = Boolean(summary && summary.running)
                        const title = nativeSessionTitle(summary, id)
                        const opening = pendingAction === 'open:' + id
                        return h('li', { key: String(id), className: 'wa-reminder-row' },
                          h('span', { className: 'wa-reminder-main' },
                            h('span', { className: 'wa-reminder-title' }, title),
                            sessionUpdatedTime(summary) ? h('span', {className:'wa-meta'}, ' · ' + formatDateTime(sessionUpdatedTime(summary), t)) : null),
                          h('div', { className: 'wa-form-actions' },
                            id === activeFeishuId ? h('span', { className: 'wa-meta' }, t('native.feishu')) : null,
                            running ? h('span', { className: 'wa-badge wa-badge-accent' }, t('native.running')) : null,
                            ActionButton({
                              small: true, disabled: !navigationAvailable || Boolean(pendingAction),
                              'aria-label': t('native.openSession', { title }),
                              onClick: () => { void openNativeSession(id) },
                            }, opening ? t('native.opening') : t('native.open'))))
                      })),
                    sortedIds.length > 5
                      ? h('div', { className: 'wa-form-actions' },
                        ActionButton({ small: true, onClick: () => setShowAll(value => !value) },
                          showAll ? t('native.less') : t('native.more')))
                      : null)
                  : h('div', { className: 'wa-empty wa-empty-compact' }, t('native.emptySessions'))))
          )
        : null)
    }

    function ProjectPicker({state,applyAction,selected,onChoose,disabled,compact,initialRoot,liveCount}) {
      const spaces = state.spaces || []
      const [root,setRoot] = useState(initialRoot || spaces[0]?.path || '')
      const [result,setResult] = useState(null)
      const [query,search] = useState('')
      const [manual,setManual] = useState(false)
      const [path,setPath] = useState('')
      const [open,expand] = useState(!compact || !selected)
      const [revision,refresh] = useState(0)
      const [busy,setBusy] = useState(false)
      const [error,setError] = useState('')
      const space = spaces.find(r=>r.path===root)
      useEffect(()=>{
        if (!root || !open) return
        let ignore=false
        setResult(null)
        setError('')
        performAssistantAction('discover-projects',{root}).then(({outcome})=>{
          if (!ignore) setResult(outcome)
        }).catch(err=>{ if (!ignore) setError(err.message) })
        return ()=>{ignore=true}
      },[root,revision,open])
      const rows = (result?.items || []).filter(p=>p.label.toLowerCase().includes(query.trim().toLowerCase()))
      const locked = busy || disabled
      async function register(p,pinned) {
        setBusy(true)
        setError('')
        try {
          const response=await applyAction('register-project','register-project',{root,cwd:p.cwd,key:p.key,pinned},null)
          if (!response.ok) {setError(response.error);return}
          if (pinned===undefined) {
            onChoose(response.outcome)
            setManual(false);setPath('')
            if (compact) expand(false)
          }
          refresh(n=>n+1)
        } finally {setBusy(false)}
      }
      if (!space) return h('p',{className:'wa-meta'},'请先在工作空间绑定一个目录。')
      return h('div',{className:'wa-project-picker'},
        h('div',{className:'wa-project-tools'},
          h('select',{className:'wa-select',value:root,'aria-label':'选择工作空间',disabled:locked,
            onChange:e=>{
              setRoot(e.target.value);search('');setResult(null);setManual(false);setPath('')
              onChoose(null);expand(true)
            }},spaces.map(r=>h('option',{key:r.path,value:r.path,title:r.path},r.name))),
          ActionButton({small:true,disabled:locked,onClick:()=>expand(!open),title:selected?.cwd},
            selected ? (selected.cwd.startsWith(root+'/') ? selected.cwd.slice(root.length+1) : selected.cwd.split('/').pop())+' ▾' : open?'收起项目':'选择项目 ▾'),
          compact && ActionButton({small:true,disabled:locked,onClick:()=>{onChoose(null);expand(false)}},selected?'切回日常':'日常对话'),
          open && ActionButton({small:true,disabled:locked,onClick:()=>refresh(n=>n+1)},'刷新项目'),
          open && ActionButton({small:true,disabled:locked,onClick:()=>{setManual(!manual);setError('')}},manual?'取消添加':'＋ 手动添加')),
        open && h(React.Fragment,null,
          h('div',{className:'wa-meta'},root),
          manual && h('form',{className:'wa-project-tools',onSubmit:e=>{e.preventDefault();void register({cwd:path})}},
            h('input',{className:'wa-input',value:path,placeholder:'已有目录，相对路径或绝对路径',onChange:e=>setPath(e.target.value)}),
            ActionButton({type:'submit',small:true,disabled:locked || !path.trim()},'添加并选择')),
          h('input',{type:'search',className:'wa-input',placeholder:'搜索项目名或子目录',value:query,onChange:e=>search(e.target.value)}),
          result && h('div',{className:'wa-project-list'},rows.map(p=>
            h('div',{key:p.key,className:'wa-project-row','data-selected':selected?.key===p.key},
              h('button',{type:'button',disabled:locked,onClick:()=>void register(p),title:p.cwd},
                h('strong',null,p.label),
                h('small',null,[p.recent?'最近 '+new Date(p.recent).toLocaleDateString():p.plain?'普通目录':'项目',
                  selected?.key===p.key && liveCount!=null?liveCount+' 条记忆':p.count==null?'数量未知':p.count+' 条记忆'].join(' · '))),
              ActionButton({small:true,disabled:locked,'aria-label':(p.pinned?'取消置顶 ':'置顶 ')+p.label,
                onClick:()=>void register(p,!p.pinned)},p.pinned?'★ 已置顶':'☆ 置顶')))),
          result && !rows.length && h('p',{className:'wa-meta'},'未找到匹配项目，可手动添加已有目录。'),
          !result && !error && h('p',{className:'wa-meta'},'正在读取目录…'),
          (result?.truncated || result?.skipped>0) && h('p',{className:'wa-meta'},'部分目录未扫描，请使用手动添加。'),
          error && h('p',{role:'alert'},error)))
    }

    function MemoryCenter(props) {
      const { state,t } = props
      const [selected, select] = useState(props.initialLibrary || '')
      const [browse, setBrowse] = useState(!!props.initialLibrary)
      const [preferredRoot, setPreferredRoot] = useState('')
      const [data, setData] = useState(null)
      const [filter, setFilter] = useState(props.filter || 'all')
      const [error, setError] = useState('')
      const [saving, setSaving] = useState(Boolean(selected))
      useEffect(() => { if (props.filter) setFilter(props.filter) }, [props.filter])
      useEffect(()=>{ if (selected) void manage(selected,'list') },[])
      async function manage(id, action, input) {
        setSaving(true)
        setError('')
        try {
          const result = await performAssistantAction('project-memory', { id, action, input })
          setData(result.state)
          return true
        } catch (err) { setError(err.message); return false }
        finally { setSaving(false) }
      }
      const catalog = state.catalog || []
      const current = catalog.find(p=>p.key===selected)
      const layer = browse ? '项目' : selected ? '空间' : '通用'
      const anchor = current || catalog.find(p=>p.space)
      const initialRoot = (state.spaces || []).filter(r=>r.name===anchor?.name && (anchor.cwd===r.path || anchor.cwd.startsWith(r.path+'/')))
        .sort((a,b)=>b.path.length-a.path.length)[0]?.path
      const choices = name => catalog.filter(p=>p.space ? name==='空间' : name==='项目')
      function switchTo(id) {
        select(id); setData(null); setFilter('all'); setError('')
        if (id) void manage(id,'list')
      }
      return h('div',{className:'wa-stack'},
        h('div',{className:'wa-card wa-stack'},
          h('div',{className:'wa-section-head'},
            h('h2',null,'记忆库'),
            h('select',{className:'wa-select',style:{width:'auto'},'aria-label':'自动记忆',disabled:!!props.busy,
              value:state.captureMode || 'smart',onChange:e=>props.runAction('capture','capture-mode',{mode:e.target.value},'已更新所有场景的记录方式')},
              h('option',{value:'smart'},'智能记录'), h('option',{value:'explicit'},'仅明确要求'), h('option',{value:'manual'},'手动管理'))),
          h('p',{className:'wa-meta'},state.captureMode==='manual'?'已关闭对话自动记录，可手动添加。':
            state.captureMode==='explicit'?'只处理以「记住」等开头的简短陈述。':'桌面和飞书自动记录明确要求及直接表达的偏好。推测先放入待确认，普通问答不自动保存。'),
          h('div',{className:'wa-library-grid'},['通用','空间','项目'].map((name,i)=>{
            const rows=choices(name)
            return h('button',{key:name,type:'button',className:'wa-chip wa-layer','aria-pressed':layer===name,
              disabled:saving || !!props.busy || (i>0 && !state.spaces?.length),
              onClick:()=>{
                if (layer===name) return
                if (i===2) setPreferredRoot(current?.space ? current.cwd : '')
                setBrowse(i===2)
                switchTo(i===1?rows[0].key:'')
              }},
              h('strong',null,name+'记忆'),h('small',null,i===0?'跨场景偏好 · 可选同步':rows.length?rows.length+' 个库 · 仅本机':i===1 || !state.spaces?.length?'先绑定工作目录':'发现项目 · 仅本机'))
          })),
          browse && h(ProjectPicker,{state,initialRoot:preferredRoot || initialRoot,applyAction:props.applyAction,selected:current,liveCount:data?.memories.length,
            disabled:saving || !!props.busy,onChoose:p=>switchTo(p?.key || '')}),
          browse && current && h('p',{className:'wa-meta'},'正在管理 · '+current.cwd),
          browse && choices('项目').length>0 && h('details',{className:'wa-meta'},
            h('summary',{style:{cursor:'pointer'}},'已保存的项目库（包括目录已移动的项目）'),
            h('select',{className:'wa-select','aria-label':'已保存的项目库',value:selected,disabled:saving || !!props.busy,
              onChange:e=>{setPreferredRoot('');switchTo(e.target.value)}},
              h('option',{value:''},'选择历史项目库'),choices('项目').map(p=>h('option',{key:p.key,value:p.key},p.name+' / '+p.cwd)))),
          selected && !browse && h('select',{className:'wa-select','aria-label':'当前记忆库',value:selected,disabled:saving || !!props.busy,
            onChange:e=>switchTo(e.target.value)},choices(layer).map(p=>h('option',{key:p.key,value:p.key},p.name+' / '+p.cwd))),
          h('p',{className:'wa-meta'},browse && !selected?'选择项目即可管理记忆，无需创建对话。':selected?'本库内容可与通用偏好一起使用，不进入 Gitee。':'正式项目资料请放在空间或项目库。自动提取的原话默认仅本机。')),
        error && h('p',{role:'alert'},error),
        browse && !selected ? null : !selected ? h(MemoryTab,props) : data ? h(MemoryTab,{key:selected,library:selected,t,state:data,privateLibrary:true,
          busy:saving?'project':'',filter,setFilter,runAction:(_,action,input)=>manage(selected,action,input)})
          : saving && h('p',null,'正在读取记忆…'))
    }

    function MemoryTab({ t, state, busy, runAction, filter, setFilter, privateLibrary, library }) {
      const [form, setForm] = useState(null)
      const now = Date.parse(state.serverTime) || Date.now()
      const [query, setQuery] = useState('')
      const [category, changeCategory] = useState('')
      const [ids, choose] = useState([])
      const [draft, preview] = useState(null)
      const memories = state.memories
      const notes = state.notes || {}
      const archive = state.archive || []
      const selected = ids.map(id=>memories.find(m=>m.id===id)).filter(Boolean)
      const [pairs,setPairs] = useState(null)
      const [scanning,setScanning] = useState(false)
      const [scanError,setScanError] = useState('')
      const [original,setOriginal] = useState([])
      const byId = new Map(memories.map(m=>[m.id,m]))
      async function review() {
        setScanning(true); setScanError('')
        try {
          const result = await performAssistantAction('review-pairs',{library})
          setPairs(result.outcome)
        } catch (error) { setScanError(error.message) }
        finally { setScanning(false) }
      }
      const suggestions = pairs?.filter(pair=>pair.ids.every((id,i)=>{
        const row=byId.get(id)
        return row?.status==='active' && !isExpiredMemory(row,now) && row.content===pair.original[i]
      }))
      function beginMerge(rows) {
        choose(rows.map(m=>m.id))
        const content=rows.map(m=>m.content)
        setOriginal(content)
        preview(content.join('；'))
        setPairs(null)
      }
      async function organize(action,input) {
        if (await runAction(action,action,input,'记忆已更新')) { choose([]); preview(null) }
      }
      const expired = memory => isExpiredMemory(memory, now)
      const counts = {
        all: memories.length, archive: archive.length,
        long: memories.filter(memory => memory.status === 'active' && memory.scope === 'long' && !expired(memory)).length,
        short: memories.filter(memory => memory.status === 'active' && memory.scope === 'short' && !expired(memory)).length,
        pending: memories.filter(memory => memory.status === 'pending').length,
        expired: memories.filter(expired).length,
      }
      const filtered = (filter==='archive'?archive:memories).filter(memory => {
        if (category && category!==memory.category) return false
        const note = notes[memory.id]
        if (![memory.content,t(`cat.${memory.category}`),note?.method,note?.session,
          note?.taskId !== undefined && note?.taskId !== null ? '#' + note.taskId : '',
          ...(note?.tags || [])].join(' ').toLowerCase().includes(query.trim().toLowerCase())) return false
        if (filter==='archive') return true
        if (filter === 'all') return true
        if (filter === 'long' || filter === 'short') {
          return memory.status === 'active' && memory.scope === filter && !expired(memory)
        }
        if (filter === 'pending') return memory.status === 'pending'
        return expired(memory)
      }).toSorted((left, right) => {
        const rank = memory => memory.status === 'pending' ? 0 : expired(memory) ? 2 : 1
        return Number(!!notes[right.id]?.pinned)-Number(!!notes[left.id]?.pinned) || rank(left) - rank(right) || Date.parse(right.updatedAt) - Date.parse(left.updatedAt)
      })

      const saveMemory = async (action, payload, successText) => {
        const ok = await runAction('memory-form', action, payload, (next, outcome) => {
          if (action === 'add-memory' && outcome && outcome.duplicate) {
            return outcome.memory && outcome.memory.status === 'pending'
              ? t('memory.duplicatePending')
              : t('memory.duplicateActive')
          }
          return successText
        })
        if (ok) {
          setForm(null)
          changeCategory(payload.category)
          setQuery('')
          setFilter('all')
        }
        return ok
      }
      const confirmMemory = (memory) => {
        void runAction(`memory-${memory.id}`, 'confirm-memory', { id: memory.id }, t('memory.confirmed'))
      }
      const ignoreMemory = (memory) => {
        if (busy !== '') return
        if (!window.confirm(t('confirm.ignoreMemory'))) return
        void runAction(`memory-${memory.id}`, 'delete-memory', { id: memory.id }, t('memory.ignored'))
      }
      const deleteMemory = (memory) => {
        if (busy !== '') return
        if (!window.confirm(t('confirm.deleteMemory'))) return
        void runAction(`memory-${memory.id}`, 'delete-memory', { id: memory.id }, t('memory.deleted'))
      }
      const promoteMemory = (memory) => {
        void runAction(`memory-${memory.id}`, 'promote-memory', { id: memory.id }, t('memory.promoted'))
      }
      const purgeExpired = () => {
        const n = counts.expired
        if (busy !== '') return
        if (!window.confirm(t('confirm.purgeExpired', { n }))) return
        void runAction('purge-expired', 'purge-expired', {}, t('memory.purged', { n }))
      }

      const items = filtered.map(memory => {
        const memoryExpired = expired(memory)
        const pending = memory.status === 'pending'
        const actions = []
        const id = memory.id
        const note = notes[id] || {}
        const button = (label,onClick) => ActionButton({small:true,disabled:!!busy,onClick},label)
        const annotate = patch => organize('annotate-memory',{id,...patch})
        if (memory.archivedAt) {
          actions.push(button('恢复',()=>organize('restore-memory',{id})),
            button('删除归档',()=>window.confirm('删除后无法恢复，相关合并将无法撤销。') && organize('erase-archive',{id})))
        } else if (pending) {
          actions.push(ActionButton({
            small: true, disabled: busy !== '',
            onClick: () => setForm({ mode: 'edit', entry: memory }),
          }, t('memory.edit')))
          actions.push(ActionButton({
            small: true, variant: 'primary', disabled: busy !== '',
            onClick: () => confirmMemory(memory),
          }, t('memory.confirm')))
          actions.push(ActionButton({
            small: true, disabled: busy !== '',
            onClick: () => ignoreMemory(memory),
          }, t('memory.ignore')))
        } else if (!memoryExpired) {
          if (memory.scope === 'short') {
            actions.push(ActionButton({
              small: true, disabled: busy !== '',
              onClick: () => promoteMemory(memory),
            }, t('memory.promote')))
          }
          actions.push(ActionButton({
            small: true, disabled: busy !== '',
            onClick: () => setForm({ mode: 'edit', entry: memory }),
          }, t('memory.edit')))
          actions.push(ActionButton({
            small: true, variant: 'danger', disabled: busy !== '',
            onClick: () => deleteMemory(memory),
          }, t('memory.delete')))
        } else {
          actions.push(ActionButton({
            small: true, variant: 'danger', disabled: busy !== '',
            onClick: () => deleteMemory(memory),
          }, t('memory.delete')))
        }
        if (!pending && !memory.archivedAt) {
          actions.push(button('归档',()=>organize('archive-memory',{id})))
          if (!memoryExpired) {
            actions.push(button(note.pinned?'取消置顶':'置顶',()=>annotate({pinned:!note.pinned})))
            if (note.parents && !note.reverted) actions.push(button('撤销合并',()=>window.confirm('归档当前内容并恢复全部原文？') && organize('undo-merge',{id})))
          }
        }
        if (!privateLibrary && !memory.archivedAt) {
          actions.push(button(note.local?'允许同步':'设为仅本机',()=>annotate({local:!note.local})))
        }
        return h('article', {
          key: memory.id,
          className: cx('wa-item', pending && 'wa-item-pending', memoryExpired && 'wa-item-expired'),
        },
        h('div', { className: 'wa-item-top' },
          h('div', { className: 'wa-tag-row' },
            h('span', { className: cx('wa-badge', memory.scope === 'long' ? 'wa-badge-accent' : 'wa-badge-warm') },
              t(`memory.scope.${memory.scope}`)),
            h('span', { className: 'wa-badge wa-badge-muted' }, t(`cat.${memory.category}`)),
            pending ? h('span', { className: 'wa-badge wa-badge-warn' }, t('memory.status.pending')) : null,
            memoryExpired ? h('span', { className: 'wa-badge wa-badge-error' }, t('memory.expiredTag')) : null),
          h('span', { className: 'wa-importance' }, t('memory.importance', { n: memory.importance }))),
        h('p', { className: 'wa-item-content' },note.pinned?'📌 ':'',memory.content),
        note.taskId !== undefined && note.taskId !== null
          ? h('p', { className: 'wa-meta' }, t('memory.sourceTask', { id: note.taskId }))
          : null,
        h('div',{className:'wa-tag-row'},
          !pending && !memoryExpired && !memory.archivedAt && h('label',null,h('input',{type:'checkbox',checked:ids.includes(id),disabled:!!busy || draft!==null,
            onChange:e=>choose(e.target.checked?[...ids,id]:ids.filter(i=>i!==id))}),' 合并'),
          h('span',{className:'wa-meta'},privateLibrary || note.local || memory.archivedAt?'仅本机':'可同步'),
          (note.tags || []).map(tag=>h('span',{key:tag,className:'wa-badge wa-badge-muted'},'#'+tag))),
        h('details', {className:'wa-meta'},
          h('summary',{style:{cursor:'pointer'}},'来源与详情 · '+(note.method || (memory.source==='proposal'?'助理提议':'历史记录'))),
          h('p',null,'更新于 '+new Date(memory.updatedAt).toLocaleString(),note.session?' · 来源会话 '+note.session:''),
          note.reason && h('p',null,note.reason),
          memory.confirmedAt && h('p',null,'确认于 '+new Date(memory.confirmedAt).toLocaleString()),
          memory.archivedAt && h('p',null,'归档于 '+new Date(memory.archivedAt).toLocaleString()),
          note.parents?.map(key=>h('p',{key},'原文 · '+([...archive,...memories].find(m=>m.id===key)?.content || '已移除'))),
          !pending && !memory.archivedAt && h('form',{onSubmit:e=>{e.preventDefault();annotate({tags:e.currentTarget.elements.tags.value})}},
            h('input',{name:'tags',className:'wa-input',placeholder:'最多 8 个标签，以空格分隔',defaultValue:(note.tags || []).join(' ')}),
            ActionButton({type:'submit',small:true,disabled:!!busy},'保存标签'))),
        note.history?.length>0 && h('details',{className:'wa-meta'},
          h('summary',{style:{cursor:'pointer'}},'正文历史 · '+note.history.length+' 个版本'),
          h('p',null,'恢复只替换正文，当前内容会保留为新版本，恢复后标为仅本机。'),
          note.history.map(version=>h('div',{className:'wa-card',key:version.key},
            h('small',null,new Date(version.changedAt).toLocaleString()+' · '+version.method+'前'),
            h('p',{className:'wa-item-content'},version.content),
            !memory.archivedAt && memory.content!==version.content && button('恢复这版正文',()=>{
              if (window.confirm('恢复这版正文并设为仅本机？')) void organize('restore-content',{id,key:version.key,expected:memory.content})
            })))),
        pending && memory.reason ? h('p', { className: 'wa-meta' }, t('memory.reason', { reason: memory.reason })) : null,
        h('div', { className: 'wa-item-meta' },
          h('span', null, t('memory.created', { date: formatShortDate(memory.createdAt, t) })),
          memory.expiresAt ? h('span', null, `· ${t('memory.expires', { date: formatShortDate(memory.expiresAt, t) })}`) : null),
        h('div', { className: 'wa-item-actions' }, ...actions))
      })

      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' },
          h('div', null,
            h('h2', null, '记忆整理'),
            h('p', null, '置顶常用内容，勾选多条预览合并。归档内容可恢复，不参与日常检索。')),
          form === null ? ActionButton({
            variant: 'primary', onClick: () => setForm({ mode: 'add' }),
          }, `+ ${t('memory.add')}`) : null),
        h('input',{className:'wa-input',type:'search',placeholder:'搜索正文、标签、来源或分类',value:query,onChange:e=>setQuery(e.target.value)}),
        h('div',{className:'wa-category-grid'}, MEMORY_CATEGORIES.map(c=>{
          const rows=memories.filter(m=>m.category===c && !expired(m))
          const count=b=>rows.filter(m=>(m.status==='pending'?'pending':m.scope)===b).length
          const limits=state.memoryLimits?.[c]
          const amount=b=>count(b)+(limits?.[b]?'/'+limits[b]:'')
          return h('button',{key:c,type:'button',className:'wa-chip wa-layer','aria-pressed':category===c,
            onClick:()=>changeCategory(category===c?'':c)},
            h('strong',null,t(`cat.${c}`)), h('small',null,'长 '+amount('long')+' · 短 '+amount('short')+' · 待 '+amount('pending')))
        })),
        h('div',{className:'wa-quota-row'},
          h('span',{className:'wa-meta'},category?'正在查看「'+t(`cat.${category}`)+'」':'长 / 短 / 待 分别为长期、短期和待确认。各分类独立计数。'),
          category && ActionButton({small:true,onClick:()=>changeCategory('')},'显示全部分类')),
        h('details',{className:'wa-card'},
          h('summary',{style:{cursor:'pointer'}},'设置分类容量 · '+t(`cat.${category || 'preference'}`)),
          h('p',{className:'wa-meta'},'选择上方分类可分别设置。0 表示不设分类上限。每轮提示词最多选取 10 条。'),
          h('form',{className:'wa-quota-row',key:category,onSubmit:e=>{
            e.preventDefault()
            const inputs=e.currentTarget.elements
            void runAction('limits','memory-limits',{category:category || 'preference',long:+inputs.long.value,short:+inputs.short.value,pending:+inputs.pending.value},'该分类容量已更新')
          }},['long','short','pending'].map(b=>h('label',{key:b,className:'wa-field',style:{flex:1}},
            t(`memory.filter.${b}`),h('input',{className:'wa-input',type:'number',name:b,min:0,max:10000,required:true,defaultValue:state.memoryLimits?.[category || 'preference']?.[b] || 0}))),
            ActionButton({type:'submit',disabled:!!busy},'保存容量'))),
        h('div',{className:'wa-chip-row'},[...new Set([...memories,...archive].flatMap(m=>notes[m.id]?.tags || []))].map(tag=>
          h('button',{type:'button',key:tag,className:'wa-chip','aria-pressed':query===tag,onClick:()=>setQuery(query===tag?'':tag)},'#'+tag))),
        !selected.length && !form && h('div',{className:'wa-card wa-stack'},
          h('div',{className:'wa-section-head'},
            h('div',null,h('strong',null,'相似记忆检查'),h('p',{className:'wa-meta'},'仅比较当前库内期限相同的生效记录。按文字相似度提示，需手动确认。')),
            ActionButton({small:true,disabled:!!busy || scanning,onClick:review},scanning?'检查中…':'检查当前库')),
          scanError && h('p',{role:'alert'},scanError),
          suggestions && !suggestions.length && h('p',{className:'wa-meta'},'当前没有可显示的相似记忆。'),
          suggestions?.map(pair=>h('article',{className:'wa-item',key:pair.ids.join('/')},
            h('strong',null,'文字相似度 '+pair.score+'%'+(pair.conflict?' · 数值或否定表达不同，请核对':' ')),
            pair.original.map((content,i)=>h('p',{key:i,className:'wa-item-content'},content)),
            h('div',{className:'wa-item-actions'},
              ActionButton({small:true,onClick:()=>setPairs(pairs.filter(p=>p!==pair))},'本次忽略'),
              !pair.conflict && ActionButton({small:true,onClick:()=>beginMerge(pair.ids.map(id=>byId.get(id)))},'预览合并'))))),
        selected.length>0 && h('div',{className:'wa-card'},
          h('h3',null,'已选 '+selected.length+' 条 · 合并后保留原文归档'),
          selected.map(m=>h('p',{key:m.id,className:'wa-meta'},m.content)),
          draft!==null && h('textarea',{className:'wa-textarea',rows:4,value:draft,onChange:e=>preview(e.target.value)}),
          h('div',{className:'wa-item-actions'},
            ActionButton({disabled:!!busy,onClick:()=>{choose([]);preview(null)}},'取消'),
            draft===null ? ActionButton({disabled:selected.length<2,onClick:()=>beginMerge(selected)},'预览合并')
              : ActionButton({variant:'primary',disabled:!!busy || !draft.trim() || draft.length>280,
                onClick:()=>organize('merge-memory',{ids,content:draft,expected:original})},'确认合并 '+draft.length+'/280'))),
        counts.expired > 0 && h('div',null,ActionButton({
          small:true,variant:'danger',disabled:busy!=='',onClick:purgeExpired,
        },t('memory.purgeExpired',{n:counts.expired}))),
        form !== null ? h(MemoryForm, {
          key: form.mode === 'edit' ? form.entry.id : 'new',
          tags: notes[form.entry?.id]?.tags, defaultCategory:category, t, privateLibrary, initial: form.mode === 'edit' ? form.entry : null, busy, onSave: saveMemory,
          onCancel: () => setForm(null),
        }) : null,
        h('div', { className: 'wa-chip-row', role: 'group', 'aria-label': t('memory.filters') },
          ['all', 'long', 'short', 'pending', 'expired','archive'].map(id => h('button', {
            key: id, type: 'button', className: 'wa-chip', 'aria-pressed': filter === id,
            onClick: () => setFilter(id),
          }, `${id==='archive'?'归档':t(`memory.filter.${id}`)} ${counts[id]}`))),
        filtered.length === 0
          ? h('div', { className: 'wa-empty' },
            h('p', null, query || category ? '没有符合条件的记忆' : filter==='archive'?'暂无归档':t(`memory.empty.${filter}`)),
            h('p', { className: 'wa-muted' }, t('memory.emptyHint')))
          : h('div', { className: 'wa-list' }, ...items))
    }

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

    function chatBlocksText(content) {
      if (!Array.isArray(content)) return ''
      return content.map(block => {
        if (!block || typeof block !== 'object') return ''
        if (block.type === 'text') return typeof block.text === 'string' ? block.text : ''
        if (block.type === 'image') return '[图片]'
        if (block.type === 'file') return '[文件]'
        return ''
      }).join('')
    }

    function chatReasoningText(content) {
      if (!Array.isArray(content)) return ''
      return content.filter(block => block && block.type === 'reasoning')
        .map(block => typeof block.text === 'string' ? block.text : '')
        .join('')
    }

    function buildChatItems(entries) {
      const items = []
      const tools = new Map()
      for (const entry of entries || []) {
        if (!entry || entry.type !== 'event') continue
        const event = entry.event
        if (!event || !event.data) continue
        const data = event.data
        if (event.type === 'user/message') {
          if (data.source && data.source.kind === 'user') {
            const quoted = data.content?.find?.((b,i)=>i>0 && b.text?.startsWith?.('\n\n[WA-HISTORY]'))
            let sources=[]
            if (quoted) {
              try {
                const parsed=JSON.parse(quoted.text.split('\n').at(-1))
                if (Array.isArray(parsed)) sources=parsed.filter(x=>Number.isInteger(x?.seq) && Number.isInteger(x.segment) && typeof x.text==='string').slice(0,3)
              } catch {}
            }
            const visible=Array.isArray(data.content)?data.content.filter((b,i)=>b!==quoted && !(i>0 && (b.text?.startsWith?.('\n\n本轮为飞书') || b.text?.startsWith?.('\n\n本轮飞书任务。')))):data.content
            const text = chatBlocksText(visible).trim()
            if (text.length > 0) items.push({ kind: 'user', id: `u-${event.seq}`, text, sources, time: event.time })
          }
          continue
        }
        if (event.type === 'assistant/message') {
          const content = data.message && data.message.content
          const text = chatBlocksText(content).trim()
          const reasoning = chatReasoningText(content).trim()
          if (text.length > 0 || reasoning.length > 0) {
            items.push({
              kind: 'assistant', id: `a-${event.seq}`, text, reasoning,
              interrupted: data.interrupted === true, turn: data.turn, step: data.step, time: event.time,
            })
          }
          continue
        }
        if (event.type === 'tool/call') {
          const item = {
            kind: 'tool', id: `t-${event.seq}`,
            callId: data.callId, name: typeof data.name === 'string' ? data.name : 'tool',
            status: 'running', time: event.time,
          }
          items.push(item)
          tools.set(data.callId, item)
          continue
        }
        if (event.type === 'tool/result') {
          const callId = data.message && (data.message.toolCallId
            || (data.message.source && data.message.source.callId))
          const item = tools.get(callId)
          if (item) item.status = data.message && data.message.isError ? 'error' : 'done'
          continue
        }
        if (event.type === 'turn/end') {
          const reason = data.reason
          if (!reason) continue
          if (reason.kind === 'error') {
            const failure = reason.error || {}
            items.push({
              kind: 'error', id: `e-${event.seq}`,
              text: typeof failure.message === 'string' ? failure.message : '',
              code: typeof failure.code === 'string' ? failure.code : undefined,
              time: event.time,
            })
          } else if (reason.kind === 'interrupted') {
            items.push({ kind: 'error', id: `e-${event.seq}`, text: '', code: 'INTERRUPTED', time: event.time })
          }
        }
      }
      return items
    }

    function liveFromEntries(entries, items) {
      let text = ''
      let reasoning = ''
      const committed = new Set((items || []).filter(item => item.kind === 'assistant')
        .map(item => `${item.turn}:${item.step}`))
      for (const entry of entries || []) {
        if (!entry || entry.type !== 'transient' || !entry.event) continue
        if (entry.event.type !== 'assistant/live-chunk') continue
        const data = entry.event.data
        const chunk = data && data.chunk
        if (!chunk) continue
        if (data && committed.has(`${data.turn}:${data.step}`)) continue
        if (chunk.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text
        else if (chunk.type === 'reasoning-delta' && typeof chunk.text === 'string') reasoning += chunk.text
      }
      return { text, reasoning }
    }

    function useRetainedChatSession(sessions, sessionId) {
      const [current, setCurrent] = useState({ sessionId: null, status: 'idle', binding: null, error: '' })

      useEffect(() => {
        if (!sessionId) {
          setCurrent({ sessionId: null, status: 'idle', binding: null, error: '' })
          return undefined
        }
        let active = true
        let reference
        setCurrent({ sessionId, status: 'loading', binding: null, error: '' })
        try {
          reference = sessions.retain(sessionId, {
            source: 'workAssistant', connection: true, facets: { conversation: true },
          })
        } catch (error) {
          setCurrent({
            sessionId, status: 'error', binding: null,
            error: error && error.message ? error.message : String(error),
          })
          return undefined
        }
        reference.ready.then(() => {
          if (active) setCurrent({ sessionId, status: 'ready', binding: reference.binding, error: '' })
        }, error => {
          if (active) {
            setCurrent({
              sessionId, status: 'error', binding: null,
              error: error && error.message ? error.message : String(error),
            })
          }
        })
        return () => {
          active = false
          try { reference.release() } catch {}
        }
      }, [sessions, sessionId])

      const matches = current.sessionId === sessionId
      const binding = matches ? current.binding : null
      const sessionSnapshot = useObservable(binding ? binding.session : undefined)
      const eventWindow = useObservable(binding ? binding.eventSource : undefined)
      return {
        status: matches ? current.status : (sessionId ? 'loading' : 'idle'),
        error: matches ? current.error : '',
        binding,
        sessionSnapshot,
        eventWindow,
      }
    }

    function conversationTitleFromText(text) {
      const clean = text.replace(/\s+/g, ' ').trim()
      if (clean.length === 0) return ''
      return clean.length > 28 ? `${clean.slice(0, 27)}…` : clean
    }

    function ChatWelcome({ t, profile, onSuggestion }) {
      const suggestions = [
        'chat.suggest.meeting', 'chat.suggest.weekly',
        'chat.suggest.search', 'chat.suggest.coach',
      ]
      return h('div', { className: 'wa-chat-welcome' },
        h('div', { className: 'wa-chat-welcome-mark', 'aria-hidden': true }, h(NavSpark, { size: 22 })),
        h('h2', null, t('chat.welcomeTitle')),
        h('p', null, t('chat.welcomeSubtitle', { name: profile.assistantName })),
        h('span', { className: 'wa-chat-capabilities' }, t('chat.capabilities')),
        h('div', { className: 'wa-chat-suggestions' }, suggestions.map(key => h('button', {
          key, type: 'button', className: 'wa-chat-suggestion', onClick: () => onSuggestion(t(key)),
        },
        h('span', { className: 'wa-chat-suggestion-plus', 'aria-hidden': true }, '+'),
        h('span', null, t(key))))))
    }

    function renderInlineMarkdown(text, onOpenFile) {
      const nodes = []
      const pattern = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^\s)]+\))/g
      let last = 0
      let match
      while ((match = pattern.exec(text)) !== null) {
        if (match.index > last) {
          appendPlainTextWithPaths(nodes, text.slice(last, match.index), onOpenFile, `inline-${match.index}-text`)
        }
        const token = match[0]
        const key = `inline-${match.index}`
        if (token.startsWith('**')) {
          nodes.push(h('strong', { key }, token.slice(2, -2)))
        } else if (token.startsWith('`')) {
          const codeText = token.slice(1, -1)
          if (onOpenFile && isPathLikeOpenTarget(codeText)) {
            nodes.push(h('button', {
              key, type: 'button', className: 'wa-md-file wa-md-file-code', title: codeText,
              onClick: () => { void onOpenFile(codeText) },
            }, codeText))
          } else {
            nodes.push(h('code', { key, className: 'wa-md-inline-code' }, codeText))
          }
        } else {
          const link = /^\[([^\]]+)\]\(([^\s)]+)\)$/.exec(token)
          if (link && /^https?:\/\//i.test(link[2])) {
            nodes.push(h('a', {
              key, className: 'wa-md-link', href: link[2], target: '_blank', rel: 'noopener noreferrer',
            }, link[1]))
          } else if (link) {
            const openable = Boolean(onOpenFile) && isLocalFileLinkTarget(link[2])
            const props = {
              key, className: cx('wa-md-file', !openable && 'wa-md-file-static'),
              title: link[2],
            }
            if (openable) {
              props.type = 'button'
              props.onClick = () => { void onOpenFile(link[2]) }
            }
            nodes.push(h(openable ? 'button' : 'span', props, link[1]))
          } else {
            nodes.push(token)
          }
        }
        last = match.index + token.length
      }
      if (last < text.length) {
        appendPlainTextWithPaths(nodes, text.slice(last), onOpenFile, `inline-${text.length}-tail`)
      }
      return nodes
    }

    function renderMarkdown(text, onOpenFile) {
      if (!text) return null
      const lines = String(text).replace(/\r\n/g, '\n').split('\n')
      const blocks = []
      let index = 0
      let key = 0
      while (index < lines.length) {
        const line = lines[index]
        if (line.trim().startsWith('```')) {
          index += 1
          const code = []
          while (index < lines.length && !lines[index].trim().startsWith('```')) {
            code.push(lines[index])
            index += 1
          }
          if (index < lines.length) index += 1
          blocks.push(h('pre', { key: `code-${key++}`, className: 'wa-md-code' },
            h('code', null, code.join('\n'))))
          continue
        }
        if (line.trim() === '') {
          index += 1
          continue
        }
        const heading = /^(#{1,4})\s+(.*)$/.exec(line)
        if (heading) {
          blocks.push(h('div', { key: `heading-${key++}`, className: 'wa-md-heading' },
            ...renderInlineMarkdown(heading[2], onOpenFile)))
          index += 1
          continue
        }
        if (/^\s*[-*]\s+/.test(line)) {
          const items = []
          while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
            items.push(lines[index].replace(/^\s*[-*]\s+/, ''))
            index += 1
          }
          blocks.push(h('ul', { key: `ul-${key++}`, className: 'wa-md-list' },
            ...items.map((item, itemIndex) => h('li', { key: itemIndex }, ...renderInlineMarkdown(item, onOpenFile)))))
          continue
        }
        if (/^\s*\d+[.)]\s+/.test(line)) {
          const items = []
          while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
            items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ''))
            index += 1
          }
          blocks.push(h('ol', { key: `ol-${key++}`, className: 'wa-md-list' },
            ...items.map((item, itemIndex) => h('li', { key: itemIndex }, ...renderInlineMarkdown(item, onOpenFile)))))
          continue
        }
        const paragraph = [line]
        index += 1
        while (index < lines.length && lines[index].trim() !== ''
          && !/^(#{1,4})\s+/.test(lines[index])
          && !/^\s*[-*]\s+/.test(lines[index])
          && !/^\s*\d+[.)]\s+/.test(lines[index])
          && !lines[index].trim().startsWith('```')) {
          paragraph.push(lines[index])
          index += 1
        }
        blocks.push(h('p', { key: `p-${key++}`, className: 'wa-md-paragraph' },
          ...renderInlineMarkdown(paragraph.join('\n'), onOpenFile)))
      }
      return h('div', { className: 'wa-md' }, ...blocks)
    }

    function HistoryCitation({t,source,sessionId,count}) {
      const [original,setOriginal]=useState(null)
      const [loading,setLoading]=useState(false)
      const open=async()=>{
        if (loading) return
        if (original) { setOriginal(null); return }
        setLoading(true)
        try {
          const {outcome}=await performAssistantAction('remote-context-history',{
            sessionId,index:count-source.segment,beforeSeq:source.seq+1})
          const row=outcome.entries.find(e=>e.seq===source.seq && e.role===source.role)
          setOriginal(row?.text || t('remote.gap'))
        } catch { setOriginal(t('remote.gap')) }
        finally { setLoading(false) }
      }
      return h('div',{style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},
        ActionButton({small:true,disabled:loading,onClick:open},'#'+source.segment+' · '+source.seq+' '+(source.time?formatChatTime(source.time,t):'')),
        h('p',null,original || source.text))
    }

    function ChatMessage({ t, item, onRetry, retrying, assistantName, onOpenFile, sourceSession, segmentCount }) {
      const time = formatChatTime(item.time, t)
      if (item.kind === 'user') {
        return h('div', { className: 'wa-chat-message wa-chat-message-user' },
          h('div', { className: 'wa-chat-row wa-chat-row-user' },
            h('span', { className: 'wa-sr-only' }, t('chat.speakerUser')),
            h('div', { className: 'wa-chat-bubble wa-chat-bubble-user' }, item.text)),
          sourceSession && item.sources?.length ? h('details',{className:'wa-meta'},h('summary',null,t('remote.sources')),
            item.sources.map(s=>h(HistoryCitation,{key:sourceSession+'-'+s.segment+'-'+s.seq,t,source:s,sessionId:sourceSession,count:segmentCount}))) : null,
          time ? h('div', { className: 'wa-chat-message-meta wa-chat-message-meta-user' }, time) : null)
      }
      if (item.kind === 'assistant') {
        return h('div', { className: 'wa-chat-message wa-chat-message-assistant' },
          h('div', { className: 'wa-chat-row wa-chat-row-assistant' },
            h('div', { className: 'wa-chat-avatar', 'aria-hidden': true }, h(NavSpark, { size: 14 })),
            h('span', { className: 'wa-sr-only' }, t('chat.speakerAssistant')),
            h('div', { className: 'wa-chat-bubble wa-chat-bubble-assistant' },
              h('div', { className: 'wa-chat-assistant-head' },
                h('span', { className: 'wa-chat-author' }, assistantName || t('chat.assistantRole')),
                time ? h('span', { className: 'wa-chat-message-time' }, time) : null),
              item.reasoning ? h('details', { className: 'wa-chat-reasoning' },
                h('summary', null, t('chat.reasoning')),
                h('div', { className: 'wa-chat-reasoning-text' }, item.reasoning)) : null,
              item.text ? renderMarkdown(item.text, onOpenFile) : null,
              item.interrupted ? h('span', { className: 'wa-chat-interrupted' }, t('chat.interrupted')) : null)))
      }
      if (item.kind === 'tool') {
        const statusKey = item.status === 'error' ? 'chat.tool.error'
          : item.status === 'done' ? 'chat.tool.done' : 'chat.tool.running'
        return h('div', { className: 'wa-chat-tool', 'data-status': item.status },
          h('span', { className: 'wa-chat-tool-dot', 'aria-hidden': true }),
          h('span', null, t('chat.toolCall', { name: item.name })),
          h('span', { className: 'wa-tool-state' }, `· ${t(statusKey)}`))
      }
      if (item.kind === 'error') {
        const detail = item.text
          || (item.code === 'INTERRUPTED' ? t('chat.interruptedByProcess') : t('chat.replyFailedNoDetail'))
        return h('div', { className: 'wa-chat-message wa-chat-message-error' },
          h('div', { className: 'wa-chat-error-row', role: 'alert' },
            h('span', { className: 'wa-chat-error-mark', 'aria-hidden': true }, '!'),
            h('div', { className: 'wa-chat-error-body' },
              h('div', { className: 'wa-chat-error-text' }, t('chat.replyFailed', { message: detail }))),
            onRetry ? ActionButton({
              small: true, disabled: Boolean(retrying), onClick: onRetry,
            }, retrying ? t('chat.sending') : t('common.retry')) : null))
      }
      return null
    }

    function ChatTyping({ t, label }) {
      return h('div', { className: 'wa-chat-message wa-chat-message-assistant' },
        h('div', { className: 'wa-chat-row wa-chat-row-assistant', role: 'status', 'aria-live': 'polite' },
          h('div', { className: 'wa-chat-avatar', 'aria-hidden': true }, h(NavSpark, { size: 14 })),
          h('div', { className: 'wa-chat-typing' }, label || t('chat.thinking'))))
    }

    function ChatTrace({ t, tools, waitingName }) {
      const running = tools.filter(tool => tool.status === 'running')
      const errors = tools.filter(tool => tool.status === 'error')
      const lastRunning = running.length > 0 ? running[running.length - 1] : null
      const waiting = typeof waitingName === 'string' && waitingName.length > 0
      const lastTime = tools.length > 0 ? formatChatTime(tools[tools.length - 1].time, t) : ''
      const summary = waiting
        ? t('chat.traceWaiting', { name: waitingName })
        : lastRunning ? t('chat.traceRunning', { name: lastRunning.name })
          : t('chat.traceDone', { count: tools.length })
      return h('details', {
        className: 'wa-chat-trace',
        'data-running': running.length > 0 && !waiting ? 'true' : 'false',
        'data-waiting': waiting ? 'true' : 'false',
        'data-error': errors.length > 0 && running.length === 0 && !waiting ? 'true' : 'false',
      },
      h('summary', null,
        h('span', { className: 'wa-chat-trace-dot', 'aria-hidden': true }),
        h('span', { className: 'wa-chat-trace-summary' }, summary,
          errors.length > 0 ? ` · ${t('chat.traceFailed', { count: errors.length })}` : ''),
        lastTime ? h('span', { className: 'wa-chat-trace-time' }, lastTime) : null),
      h('div', { className: 'wa-chat-trace-body', role: 'group', 'aria-label': t('chat.traceMeta') },
        tools.map(tool => {
          const waitingTool = waiting && tool === lastRunning
          const statusKey = waitingTool ? 'chat.tool.waiting'
            : tool.status === 'error' ? 'chat.tool.error'
              : tool.status === 'done' ? 'chat.tool.done' : 'chat.tool.running'
          return h('div', {
            key: tool.id, className: 'wa-chat-trace-item', 'data-status': tool.status,
            'data-waiting': waitingTool ? 'true' : 'false',
          },
            h('span', { className: 'wa-chat-trace-item-dot', 'aria-hidden': true }),
            h('span', { className: 'wa-chat-trace-item-name' }, t('chat.toolCall', { name: tool.name })),
            h('span', { className: 'wa-tool-state' }, `· ${t(statusKey)}`),
            tool.time ? h('span', { className: 'wa-chat-trace-item-time' }, formatChatTime(tool.time, t)) : null)
        })))
    }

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

    function useSegmentHistory(activeId, segmentIds, sessionSnapshot, items) {
      const [archive,setArchive]=useState(null)
      const archiveLock=useRef(null)
      const currentArchive=archive?.sessionId===activeId && segmentIds.length ? archive : null
      const older=currentArchive?.rows
      const timeline = useMemo(() => [...(older||[]),...groupChatTimeline(items)], [items,older])
      const pageIndex=currentArchive?.index??0
      const hasArchive=pageIndex<segmentIds.length && !sessionSnapshot?.hasMore
      useEffect(()=>{ archiveLock.current=null; setArchive(null) },[activeId])
      const fetchEarlier=async (skip=false)=>{
        if (!hasArchive || archiveLock.current || !sessionSnapshot) return
        const token={}
        archiveLock.current=token
        const page={sessionId:activeId,index:pageIndex,rows:older||[],beforeSeq:currentArchive?.beforeSeq}
        setArchive({...page,busy:true})
        try {
          const result=skip?{entries:[],beforeSeq:null}:(await performAssistantAction('remote-context-history',{
            sessionId:activeId,index:pageIndex,beforeSeq:page.beforeSeq})).outcome
          if (archiveLock.current!==token) return
          const prefix='history-'+segmentIds[pageIndex]+'-'
          const rows=result.entries.map(e=>({...e,kind:e.role,id:prefix+e.seq,segment:segmentIds.length-pageIndex}))
          if (skip || !rows.length && !page.rows.some(row=>row.id.startsWith(prefix)))
            rows.push({kind:'gap',id:prefix+'gap',segment:segmentIds.length-pageIndex})
          const unique=new Map([...rows,...page.rows].map(row=>[row.id,row]))
          setArchive({...page,rows:[...unique.values()],index:pageIndex+(result.beforeSeq==null?1:0),beforeSeq:result.beforeSeq??undefined})
        } catch {
          if (archiveLock.current===token) setArchive({...page,error:true})
        } finally { if (archiveLock.current===token) archiveLock.current=null }
      }
      return { currentArchive, older, timeline, hasArchive, fetchEarlier }
    }

    function ChatView(props) {
      const {
        t, state, sessions, workspaces, uiSession, remote, activeId, setActiveId, draft, setDraft,
        applyAction, notice, setNotice, onOpenSettings, onOpenPendingMemory,
      } = props
      const [sending, setSending] = useState(false)
      const [retrying, setRetrying] = useState(false)
      const [answeringPending, setAnsweringPending] = useState(false)
      const [pendingOpenFile, setPendingOpenFile] = useState(null)
      const [openingFile, setOpeningFile] = useState(false)
      const [filePreview, setFilePreview] = useState(null)
      const [optimistic, setOptimistic] = useState(null)
      const [historyOpen, setHistoryOpen] = useState(false)
      const sendingRef = useRef(false)
      const scrollRef = useRef(null)
      const inputRef = useRef(null)
      const lastScrollHeight = useRef(0)
      const firstItemIdRef = useRef(null)
      const lastActiveIdRef = useRef(null)
      const shouldStickToBottom = useRef(true)
      const answeringPendingRef = useRef(false)

      const conversations = useMemo(
        () => state.conversations.slice().sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt)),
        [state.conversations],
      )
      const [chosenProject, chooseProject] = useState(null)
      const [newScene, changeScene] = useState('自动')
      const [inspector, showInspector] = useState(null)
      useEffect(()=>{ showInspector(null) },[activeId, sending])
      const activeConversation = activeId ? conversations.find(item => item.id === activeId) : null
      const retained = useRetainedChatSession(sessions, activeId)
      const sessionList = useObservable(sessions.list)
      const pendingInteractions = useObservable(
        uiSession && uiSession.pendingInteractions ? uiSession.pendingInteractions : undefined,
      )
      const entries = retained.eventWindow ? retained.eventWindow.entries : []
      const sessionSnapshot = retained.sessionSnapshot
      const items = useMemo(() => buildChatItems(entries), [entries])
      const segmentIds=activeId && state.remote?.sessionId===activeId ? state.remote.segments || [] : []
      const { currentArchive, older, timeline, hasArchive, fetchEarlier } =
        useSegmentHistory(activeId, segmentIds, sessionSnapshot, items)
      const live = useMemo(() => liveFromEntries(entries, items), [entries, items])
      const userCount = useMemo(() => items.filter(item => item.kind === 'user').length, [items])
      const running = Boolean(sessionSnapshot && sessionSnapshot.running) || sending || retrying
      const openFailed = Boolean(sessionSnapshot) && (sessionSnapshot.openState === 'error' || sessionSnapshot.removed === true)
      const unavailable = Boolean(activeId) && (retained.status === 'error' || openFailed)
      const loadingSession = Boolean(activeId) && (retained.status === 'loading' || retained.status === 'idle')
      const unavailableDetail = sessionSnapshot && sessionSnapshot.removed
        ? ''
        : ((sessionSnapshot && sessionSnapshot.openError
          && (sessionSnapshot.openError.message || sessionSnapshot.openError.code))
          || retained.error || '')
      const pendingCount = state.summary && state.summary.pendingMemories ? state.summary.pendingMemories : 0
      const canSend = draft.trim().length > 0 && !sending && !retrying && !unavailable && !loadingSession
      const pendingInteraction = activeId && pendingInteractions && typeof pendingInteractions.get === 'function'
        ? pendingInteractions.get(activeId) : undefined
      const pendingApproval = pendingInteraction && pendingInteraction.kind === 'approval'
        ? pendingInteraction : null
      const pendingQuestion = pendingInteraction
        && (pendingInteraction.kind === 'question' || pendingInteraction.kind === 'plan-review')
        && Array.isArray(pendingInteraction.questions) ? pendingInteraction : null
      const pendingUnknown = pendingInteraction && !pendingApproval && !pendingQuestion ? pendingInteraction : null
      const approvalReason = pendingApproval ? pendingApprovalReason(pendingApproval, t('date.locale')) : ''
      const approvalDetail = pendingApproval ? pendingApprovalDetail(entries, pendingApproval.callId) : ''
      const lastRunningTool = useMemo(() => {
        for (let index = items.length - 1; index >= 0; index -= 1) {
          if (items[index].kind === 'tool' && items[index].status === 'running') return items[index]
        }
        return null
      }, [items])
      const typingLabel = pendingApproval ? t('chat.waitingApproval')
        : pendingQuestion ? t('chat.waitingQuestion')
          : pendingUnknown ? t('chat.waitingApproval')
            : lastRunningTool ? t('chat.runningTool', { name: lastRunningTool.name }) : t('chat.thinking')
      const traceWaitingName = pendingInteraction
        ? (lastRunningTool ? lastRunningTool.name
          : (pendingApproval && pendingApproval.toolName ? pendingApproval.toolName : null))
        : null

      useEffect(() => {
        if (optimistic && userCount > optimistic.userCount) setOptimistic(null)
      }, [optimistic, userCount])

      useEffect(() => {
        const element = scrollRef.current
        if (!element) return
        const firstId = older?.[0]?.id ?? items[0]?.id ?? null
        if (lastActiveIdRef.current !== activeId) {
          lastActiveIdRef.current = activeId
          firstItemIdRef.current = firstId
          lastScrollHeight.current = 0
          shouldStickToBottom.current = true
          element.scrollTop = element.scrollHeight
          lastScrollHeight.current = element.scrollHeight
          return
        }
        const previousFirst = firstItemIdRef.current
        const prepended = previousFirst !== null && firstId !== previousFirst
          && (items.some(item => item.id === previousFirst) || older?.some(item=>item.id===previousFirst))
        if (prepended) {
          const delta = element.scrollHeight - lastScrollHeight.current
          if (delta > 0) element.scrollTop += delta
        } else if (shouldStickToBottom.current) {
          element.scrollTop = element.scrollHeight
        }
        firstItemIdRef.current = firstId
        lastScrollHeight.current = element.scrollHeight
      }, [items, older, live.text, live.reasoning, optimistic, sending, retrying, running, activeId])

      useEffect(() => {
        const element = inputRef.current
        if (!element) return
        element.style.height = 'auto'
        element.style.height = `${Math.min(Math.max(element.scrollHeight, 24), 160)}px`
      }, [draft])

      const resetComposer = () => {
        setOptimistic(null)
        setDraft('')
        setNotice(null)
        setHistoryOpen(false)
      }
      const startNewConversation = () => {
        if (sendingRef.current) return
        setActiveId(null)
        chooseProject(null)
        resetComposer()
        if (inputRef.current) inputRef.current.focus()
      }
      const selectConversation = (id) => {
        if (sendingRef.current || id === activeId) {
          setHistoryOpen(false)
          return
        }
        setActiveId(id)
        resetComposer()
      }
      const removeConversation = async (conversation) => {
        if (sendingRef.current) return
        if (!window.confirm(t('chat.removeConfirm'))) return
        const result = await applyAction('conversation-remove', 'remove-conversation', { id: conversation.id }, null)
        if (result.ok) {
          if (conversation.id === activeId) {
            setActiveId(null)
            resetComposer()
          }
        }
      }
      const useSuggestion = (text) => {
        setDraft(text)
        setNotice(null)
        if (inputRef.current) inputRef.current.focus()
      }
      const handleScroll = (event) => {
        const element = event.currentTarget
        shouldStickToBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 80
        if (element.scrollTop<40 && !shouldStickToBottom.current && !currentArchive?.error && hasArchive && !loadingSession && !unavailable) void fetchEarlier()
      }
      const stop = async () => {
        if (!retained.binding) return
        try {
          const result = await retained.binding.session.cancel()
          if (result && result.ok === false) {
            setNotice({
              kind: 'error',
              text: t('chat.stopFailed', { message: (result.error && result.error.message) || '' }),
            })
          }
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t('chat.stopFailed', { message: error && error.message ? error.message : String(error) }),
          })
        }
      }
      const retryLast = async () => {
        if (!retained.binding || retrying) return
        setRetrying(true)
        setNotice(null)
        shouldStickToBottom.current = true
        try {
          const result = await retained.binding.session.prompt([], 'queue')
          if (!result || result.ok !== true) {
            const failure = result && result.error
            const detail = failure && (failure.message || failure.code)
              ? (failure.message || failure.code) : t('chat.replyFailedNoDetail')
            setNotice({ kind: 'error', text: t('chat.replyFailed', { message: detail }) })
          }
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t('chat.replyFailed', { message: error && error.message ? error.message : String(error) }),
          })
        } finally {
          setRetrying(false)
        }
      }
      const answerPendingInteraction = async (answer) => {
        if (!pendingInteraction || answeringPendingRef.current) return
        if (pendingApproval && pendingApproval.answerable === false) return
        answeringPendingRef.current = true
        setAnsweringPending(true)
        setNotice(null)
        shouldStickToBottom.current = true
        try {
          await pendingInteraction.answer(answer)
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t(pendingQuestion ? 'chat.questionFailed' : 'chat.approvalFailed', {
              message: error && error.message ? error.message : String(error),
            }),
          })
        } finally {
          answeringPendingRef.current = false
          setAnsweringPending(false)
        }
      }
      const openLocalFile = (rawPath) => {
        setNotice(null)
        const snapshot = sessions.list.getSnapshot()
        const summary = activeId && snapshot && snapshot.byId ? snapshot.byId[activeId] : undefined
        const home = remote && remote.$host && typeof remote.$host.home === 'string'
          ? remote.$host.home : undefined
        const path = resolveLocalFilePath(rawPath, summary && summary.cwd, home)
        const desktopFiles = remote && remote.desktopFiles
        if (!desktopFiles || typeof desktopFiles.open !== 'function') {
          setNotice({ kind: 'error', text: t('chat.openFileUnavailable', { path }) })
          return
        }
        if (path === '~' || path.startsWith('~/') || path.startsWith('~\\')) {
          setNotice({ kind: 'error', text: t('chat.openFileUnavailable', { path }) })
          return
        }
        if (isBlockedOpenPath(path)) {
          setNotice({ kind: 'error', text: t('chat.fileOpenBlocked', { path }) })
          return
        }
        setPendingOpenFile({ path })
      }
      const cancelOpenFile = () => {
        setPendingOpenFile(null)
        setNotice(null)
      }
      const confirmOpenFile = async () => {
        if (!pendingOpenFile || openingFile) return
        const path = pendingOpenFile.path
        const desktopFiles = remote && remote.desktopFiles
        if (!desktopFiles || typeof desktopFiles.open !== 'function') {
          setPendingOpenFile(null)
          setNotice({ kind: 'error', text: t('chat.openFileUnavailable', { path }) })
          return
        }
        setOpeningFile(true)
        setNotice({ kind: 'success', text: t('chat.fileOpening') })
        try {
          let timer
          const result = await Promise.race([
            desktopFiles.open({ path }),
            new Promise((_, reject) => {
              timer = setTimeout(() => reject(new Error(t('chat.openFileTimeout'))), 8000)
            }),
          ])
          clearTimeout(timer)
          if (!result || result.ok !== true) {
            const failure = result && result.error
            const message = failure && (failure.message || failure.code)
              ? (failure.message || failure.code) : t('chat.openFileUnavailable', { path })
            setNotice({ kind: 'error', text: t('chat.openFileFailed', { message }) })
          } else {
            setNotice({ kind: 'success', text: t('chat.fileOpened') })
          }
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t('chat.openFileFailed', { message: error && error.message ? error.message : String(error) }),
          })
        } finally {
          setOpeningFile(false)
          setPendingOpenFile(null)
        }
      }
      const previewPendingFile = async () => {
        if (!pendingOpenFile) return
        const path = pendingOpenFile.path
        setPendingOpenFile(null)
        setNotice(null)
        setFilePreview({ status: 'loading', path })
        try {
          const preview = await previewLocalFile(path)
          setFilePreview({ status: 'ready', ...preview })
        } catch (error) {
          setFilePreview({
            status: 'error',
            path,
            message: error && error.message ? error.message : t('chat.previewFailed'),
          })
        }
      }
      const sendMessage = async () => {
        const text = draft.trim()
        if (!text || sendingRef.current || unavailable || loadingSession) return
        sendingRef.current = true
        setSending(true)
        setNotice(null)
        setOptimistic(null)
        shouldStickToBottom.current = true
        let oneShot
        let targetId = activeId
        let targetSession = retained.binding ? retained.binding.session : null
        let createdConversationId = null
        let promptAccepted = false
        const targetTitle = activeConversation ? activeConversation.title : ''
        const baseline = items.filter(item => item.kind === 'user').length
        try {
          if (!targetId) {
            if (conversations.length >= 100) throw new Error(t('chat.conversationLimit'))
            let cwd
            if (state.spaces && chosenProject) {
              const resolved = await performAssistantAction('resolve-project', { cwd: chosenProject.cwd })
              if (resolved.outcome.key !== chosenProject.key) throw new Error('项目目录已变化，请重新选择。')
              cwd = resolved.outcome.cwd
            } else if (!state.spaces) {
              const workspaceSnapshot = await waitForWorkspaceSnapshot(workspaces)
              cwd = chooseWorkAssistantCwd(workspaceSnapshot)
            }
            const createdId = await sessions.create(cwd ? { cwd } : {})
            const added = await applyAction('conversation-add', 'add-conversation', { id: createdId, title: '', cwd, scene:newScene }, null)
            if (!added.ok) throw new Error(added.error || t('chat.createFailed', { message: '' }))
            createdConversationId = createdId
            targetId = createdId
            setActiveId(createdId)
            await sessions.refresh().catch(() => {})
            oneShot = sessions.retain(createdId, {
              source: 'workAssistant', connection: true, facets: { conversation: true },
            })
            const ready = await oneShot.ready
            targetSession = ready.session
          }
          if (!targetSession) throw new Error(t('chat.unavailable'))
          setOptimistic({ text, userCount: baseline })
          setDraft('')
          const blocks=[{type:'text',text}]
          if (targetId===state.remote?.sessionId && state.remote.recall) {
            const {outcome}=await performAssistantAction('remote-context-recall',{sessionId:targetId,text})
            if (outcome) blocks.push({type:'text',text:outcome})
          }
          const result = await targetSession.prompt(blocks, 'queue')
          if (!result || result.ok !== true) {
            const failure = result && result.error
            const detail = failure && (failure.message || failure.code) ? (failure.message || failure.code) : t('chat.unavailable')
            throw new Error(detail)
          }
          promptAccepted = true
          const title = targetTitle.length === 0 ? conversationTitleFromText(text) : ''
          const touch = await applyAction('conversation-touch', 'update-conversation', {
            id: targetId, acceptedText: text.length<=280 ? text : undefined,
            ...(title.length > 0 ? { title } : {}),
          }, null)
          const saved = touch.outcome?.capture
          if (saved) setNotice({kind:'success',text:saved.library+'记忆 · '+t(`cat.${saved.category}`)+(saved.pending?' · 待确认':' · 已自动记录')})
          if (touch.outcome?.captureError) setNotice({kind:'error',text:touch.outcome.captureError})
          if (touch.ok && title.length > 0) {
            try { await targetSession.rename(title) } catch {}
          }
        } catch (error) {
          setOptimistic(null)
          setDraft(current => current.length === 0 ? text : current)
          if (createdConversationId !== null && !promptAccepted) {
            await applyAction('conversation-rollback', 'remove-conversation', { id: createdConversationId }, null)
            setActiveId(null)
          }
          const message = error && error.message ? error.message : String(error)
          setNotice({ kind: 'error', text: t('chat.sendFailed', { message }) })
        } finally {
          if (oneShot) {
            try { oneShot.release() } catch {}
          }
          sendingRef.current = false
          setSending(false)
        }
      }
      const handleKeyDown = (event) => {
        if (event.key !== 'Enter' || event.shiftKey) return
        if (event.nativeEvent && (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)) return
        event.preventDefault()
        void sendMessage()
      }
      const loadOlder = async () => {
        if (!retained.binding) return
        try { await retained.binding.session.loadOlder() } catch {}
      }

      // An empty successor should show the previous exchange without a click.
      useEffect(()=>{
        if (hasArchive && !loadingSession && !unavailable && !currentArchive && !items.length && sessionSnapshot)
          void fetchEarlier()
      },[activeId,hasArchive,loadingSession,unavailable,!!sessionSnapshot,items.length,!!currentArchive])

      const showWelcome = !segmentIds.length && !loadingSession && !unavailable && timeline.length === 0
        && !optimistic && !running && !live.text && !live.reasoning

      const threadChildren = []
      if (hasArchive && !loadingSession && !unavailable) {
        threadChildren.push(h('div',{key:'archive',className:'wa-chat-load-older-wrap'},
          ActionButton({small:true,disabled:!!currentArchive?.busy,onClick:()=>void fetchEarlier()},
            t(currentArchive?.busy?'chat.loadingOlder':'chat.loadOlder')),
          currentArchive?.error && h('span',{role:'alert'},t('remote.gap'),
            ActionButton({small:true,onClick:()=>void fetchEarlier(true)},t('remote.skip')))))
      }
      if (sessionSnapshot && sessionSnapshot.hasMore && !unavailable) {
        threadChildren.push(h('div', { key: 'load-older', className: 'wa-chat-load-older-wrap' },
          ActionButton({
            small: true, disabled: Boolean(sessionSnapshot.loadingOlder), onClick: () => { void loadOlder() },
          }, sessionSnapshot.loadingOlder ? t('chat.loadingOlder') : t('chat.loadOlder'))))
      }
      if (sessionSnapshot && sessionSnapshot.historyLoadStatus === 'error' && !unavailable) {
        threadChildren.push(h('div', { key: 'load-older-error', className: 'wa-chat-inline-error', role: 'status' },
          t('chat.loadOlderFailed')))
      }
      if (loadingSession) {
        threadChildren.push(h('div', { key: 'loading-session', className: 'wa-loading' },
          h('span', { className: 'wa-spinner', 'aria-hidden': true }),
          h('span', null, t('chat.loadingSession'))))
      } else if (unavailable) {
        threadChildren.push(h('div', { key: 'unavailable', className: 'wa-empty wa-empty-tall' },
          h('p', { className: 'wa-empty-title' }, t('chat.unavailable')),
          unavailableDetail ? h('p', { className: 'wa-muted' }, unavailableDetail) : null,
          h('p', { className: 'wa-muted' }, t('chat.unavailableHint')),
          h('div', { className: 'wa-empty-actions' },
            ActionButton({ variant: 'primary', onClick: startNewConversation }, t('chat.new')),
            activeConversation ? ActionButton({
              onClick: () => { void removeConversation(activeConversation) },
            }, t('chat.remove')) : null)))
      } else if (showWelcome) {
        threadChildren.push(h(ChatWelcome, {
          key: 'welcome', t, profile: state.profile, onSuggestion: useSuggestion,
        }))
      } else {
        for (let index = 0; index < timeline.length; index += 1) {
          const block = timeline[index]
          if (block.segment) {
            threadChildren.push(h('div',{key:block.id,className:'wa-chat-message wa-chat-message-'+block.kind},
              h('small',{className:'wa-meta'},'#'+block.segment+' · '+(block.seq??'')+' '+(block.time?formatChatTime(block.time,t):'')),
              block.kind==='gap'?t('remote.gap'):h('div',{className:'wa-chat-bubble wa-chat-bubble-'+block.kind,
                style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},block.text)))
          } else if (block.kind === 'trace') {
            threadChildren.push(h(ChatTrace, {
              key: block.id, t, tools: block.tools,
              waitingName: pendingInteraction && lastRunningTool && block.tools.includes(lastRunningTool)
                ? traceWaitingName : null,
            }))
          } else {
            threadChildren.push(h(ChatMessage, {
              key: block.id, t, item: block, retrying,
              sourceSession:segmentIds.length?activeId:null,segmentCount:segmentIds.length,
              assistantName: state.profile.assistantName,
              onOpenFile: openLocalFile,
              onRetry: block.kind === 'error' && !running && index === timeline.length - 1 ? retryLast : undefined,
            }))
          }
        }
        if (optimistic) {
          threadChildren.push(h('div', { key: 'optimistic', className: 'wa-chat-message wa-chat-message-user' },
            h('div', { className: 'wa-chat-row wa-chat-row-user' },
              h('span', { className: 'wa-sr-only' }, t('chat.speakerUser')),
              h('div', { className: 'wa-chat-bubble wa-chat-bubble-user wa-chat-bubble-pending' }, optimistic.text)),
            h('div', { className: 'wa-chat-message-meta wa-chat-message-meta-user' }, t('chat.sending'))))
        }
        if (live.text.length > 0 || live.reasoning.length > 0) {
          threadChildren.push(h(ChatMessage, {
            key: 'live', t,
            item: { kind: 'assistant', text: live.text, reasoning: live.reasoning, interrupted: false },
            assistantName: state.profile.assistantName,
            onOpenFile: openLocalFile,
          }))
        }
        if (running && live.text.length === 0 && live.reasoning.length === 0) {
          threadChildren.push(h(ChatTyping, { key: 'typing', t, label: typingLabel }))
        }
      }

      return h(React.Fragment, null,
        h('div', {
          className: 'wa-chat-shell',
          onKeyDown: event => {
            if (event.key === 'Escape' && historyOpen) {
              event.stopPropagation()
              setHistoryOpen(false)
            }
          },
        },
          h(ChatHistory, {
            t, conversations, activeId, open: historyOpen,
            sessionList, pendingInteractions,
            onSelect: selectConversation, onNew: startNewConversation,
            onRemove: removeConversation, onClose: () => setHistoryOpen(false),
          }),
          h('main', { className: 'wa-chat-main' },
            h('header', { className: 'wa-chat-header' },
              ActionButton({
                small: true, className: 'wa-chat-menu', onClick: () => setHistoryOpen(value => !value),
                'aria-label': t('chat.history'),
                'aria-expanded': historyOpen, 'aria-controls': 'wa-chat-history',
              }, t('chat.back')),
              h('div', { className: 'wa-chat-title-wrap' },
                h('h1', { className: 'wa-chat-title' },
                  activeConversation ? (activeConversation.title || t('chat.untitled')) : t('chat.untitled')),
                h('p', { className: 'wa-chat-subtitle' }, t('chat.subtitle', { name: state.profile.assistantName }))),
              h('div', { className: 'wa-chat-header-actions' },
                pendingCount > 0 ? ActionButton({
                  small: true, onClick: () => onOpenPendingMemory(),
                }, t('chat.pendingReview', { n: pendingCount })) : null,
                ActionButton({ small: true, onClick: () => onOpenSettings('tasks') },
                  t('tasks.title') + (state.remoteRuntime?.taskCount ? ' · ' + state.remoteRuntime.taskCount : '')),
                ActionButton({ small: true, onClick: () => onOpenSettings('memory') }, h('span', null, t('chat.memorySettings'), syncDot(t, state))))),
            h('div',{className:'wa-scene-bar'},
              h('select',{className:'wa-select','aria-label':'任务场景',disabled:running,
                value:activeConversation ? activeConversation.scene || '自动' : newScene,
                onChange:e=>{
                  const scene = e.target.value
                  if (activeConversation) void applyAction('scene','update-conversation',{id:activeId,scene},null)
                  else changeScene(scene)
                }},['自动','日常','检索','开发','排障','设计','管理','学习'].map(s=>h('option',{key:s,value:s},'场景 · '+s))),
              state.spaces && activeConversation && h('small',{title:activeConversation.project?.cwd}, activeConversation.project
                ? activeConversation.project.name+' · '+activeConversation.project.cwd.split('/').pop()+' · 仅本机记忆'
                : '通用记忆'),
              state.spaces?.length>0 && !activeConversation && h(ProjectPicker,{
                state,applyAction,compact:true,selected:chosenProject,disabled:running,onChoose:chooseProject,
              }),
              activeConversation && ActionButton({small:true,onClick:async()=>{
                if (inspector?.id===activeId) return showInspector(null)
                try {
                  const result = await performAssistantAction('inspect-memory',{id:activeId})
                  showInspector({id:activeId,context:result.context})
                } catch(err) {setNotice({kind:'error',text:err.message})}
              }},inspector?.id===activeId?'收起记忆':'上次加载的记忆')),
            inspector && inspector.id===activeId && h('div',{className:'wa-recall'},
              inspector.context ? h(React.Fragment,null,
                h('strong',null,inspector.context.scene+' · 上次提示词中仍有效的记忆 '+inspector.context.items.length+' 条'),
                inspector.context.items.map((m,i)=>h('p',{key:i},h('span',{className:'wa-meta'},m.scope+' · '+m.reason+'　'),m.content)))
                : '本次启动后还没有该会话的加载记录。'),
            notice ? h('div', { className: 'wa-chat-notice' },
              h(NoticeBar, { t, notice, onClose: () => setNotice(null) })) : null,
            h('div', { className: 'wa-chat-scroll', ref: scrollRef, onScroll: handleScroll },
              h('div', {
                className: cx('wa-chat-thread', showWelcome && 'wa-chat-thread-empty'),
                'aria-live': 'off',
              }, ...threadChildren)),
            pendingOpenFile ? h(ChatFileOpenCard, {
              t, path: pendingOpenFile.path, busy: openingFile,
              onConfirm: confirmOpenFile, onPreview: previewPendingFile, onCancel: cancelOpenFile,
            }) : null,
            pendingApproval ? h(ChatApprovalCard, {
              t, approval: pendingApproval, reason: approvalReason, detail: approvalDetail,
              busy: answeringPending, onAnswer: answerPendingInteraction,
            }) : pendingQuestion ? h(ChatQuestionCard, {
              key: pendingQuestion.key || pendingQuestion.callId || 'question',
              t, pending: pendingQuestion, busy: answeringPending, onSubmit: answerPendingInteraction,
              onOpenFile: openLocalFile,
            }) : pendingUnknown ? h('div', { className: 'wa-chat-approval-wrap' },
              h('div', {
                className: 'wa-chat-approval', role: 'status', 'aria-label': t('chat.approvalWaiting'),
              },
              h('div', { className: 'wa-chat-approval-eyebrow' },
                h('span', { className: 'wa-chat-approval-dot', 'aria-hidden': true }),
                h('span', null, t('chat.approvalWaiting'))),
              h('div', { className: 'wa-chat-approval-title' }, t('chat.pendingUnsupported')),
              h('p', { className: 'wa-chat-approval-reason' }, t('chat.pendingUnsupportedHint')))) : null,
            h('div', { className: 'wa-chat-composer' },
              h('div', { className: 'wa-chat-composer-inner' },
                h('textarea', {
                  ref: inputRef, className: 'wa-chat-input', rows: 1,
                  value: draft, onChange: event => setDraft(event.target.value),
                  onKeyDown: handleKeyDown, placeholder: t('chat.placeholder'),
                  'aria-label': t('chat.placeholder'), disabled: unavailable,
                }),
                h('div', { className: 'wa-chat-composer-foot' },
                  h('span', { className: 'wa-chat-composer-hint' }, t('chat.composerHint')),
                  h('div', { className: 'wa-chat-composer-actions' },
                    sessionSnapshot && sessionSnapshot.running && retained.binding
                      ? ActionButton({ small: true, onClick: () => { void stop() } }, t('chat.stop')) : null,
                    ActionButton({
                      small: true, variant: 'primary',
                      disabled: !canSend, onClick: () => { void sendMessage() },
                    }, sending ? t('chat.sending') : t('chat.send'))
                  )
                )
              )
            )
          )
        ),
        filePreview ? h(FilePreviewDialog, {
          t,
          preview: filePreview,
          onClose: () => setFilePreview(null),
          onOpenInApp: () => {
            const path = filePreview.path
            setFilePreview(null)
            openLocalFile(path)
          },
        }) : null
      )
    }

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

    function RemoteTab({ t, state, busy, runAction, workspaces, onOpenSession }) {
      const remote = state.remote || { enabled: false, workspace: '', bindings: [], projects: [], parallelLimit: 1 }
      const runtime = state.remoteRuntime || { phase: 'disabled', pending: [], bindings: [] }
      const snapshot = useObservable(workspaces?.list)
      const available = (snapshot?.items || []).filter(w => w?.workspaceId && w.defaultEnvironmentId && w.path?.startsWith('/') && w.path !== '/')
      const bindings = Array.isArray(remote.bindings) ? remote.bindings : []
      const projects = Array.isArray(remote.projects) ? remote.projects : []
      const clampParallelLimit = value => {
        const number = Math.trunc(Number(value))
        if (!Number.isFinite(number)) return 1
        return Math.min(5, Math.max(1, number))
      }
      const [workspaceDraft, setWorkspaceDraft] = useState(remote.workspace || '')
      const [linkedId, setLinkedId] = useState(remote.workspaceId || '')
      const [confirmed, setConfirmed] = useState(null)
      const [projectWorkspaceId, setProjectWorkspaceId] = useState('')
      const [projectBindingId, setProjectBindingId] = useState('')
      const [projectAlias, setProjectAlias] = useState('')
      const [projectHistory, setProjectHistory] = useState(false)
      const [projectResume, setProjectResume] = useState(false)
      const [parallelDraft, setParallelDraft] = useState(String(clampParallelLimit(remote.parallelLimit)))
      const [projectError, setProjectError] = useState('')
      const handoffSummaryId = useId()
      const handoff = remote.handoff && typeof remote.handoff === 'object' ? remote.handoff : null
      const handoffSummary = typeof handoff?.summary === 'string' ? handoff.summary : ''
      const handoffPreviousId = handoff?.previousId != null ? String(handoff.previousId) : ''
      const hasHandoff = Boolean(handoffSummary.trim() || handoffPreviousId)
      const sessionId = remote.sessionId || ''
      const [handoffDraft, setHandoffDraft] = useState(null)
      const [handoffPreviewing, setHandoffPreviewing] = useState(false)
      const [handoffSubmitting, setHandoffSubmitting] = useState('')
      const [handoffError, setHandoffError] = useState('')
      const [historyPage,setHistoryPage] = useState(null)
      const historyRequest = useRef(0)
      const history = historyPage?.sessionId===sessionId ? historyPage : null
      async function readSegment(index,beforeSeq) {
        const request = ++historyRequest.current
        try {
          const {outcome} = await performAssistantAction('remote-context-history',{sessionId,index,beforeSeq})
          if (request===historyRequest.current) setHistoryPage({sessionId,index,...outcome,
            entries:[...outcome.entries,...(beforeSeq==null?[]:history.entries)]})
        } catch (err) { setHandoffError(err.message) }
      }
      const handoffSeqRef = useRef(0)
      const handoffPreviewRef = useRef(false)
      const handoffSubmitRef = useRef(false)
      const sessionIdRef = useRef(sessionId)
      sessionIdRef.current = sessionId
      const activeHandoffDraft = handoffDraft && String(handoffDraft.sessionId) === String(sessionId)
        ? handoffDraft : null
      const linked = available.find(w => w.workspaceId === linkedId)
      const target = linked && JSON.stringify([linked.workspaceId, linked.defaultEnvironmentId, linked.path])
      const isBusy = busy !== ''
      const canSave = linkedId ? Boolean(target && confirmed === target)
        : Boolean(workspaceDraft.trim() && (remote.workspaceId || workspaceDraft.trim() !== remote.workspace?.trim()))
      const selectedProjectWorkspace = available.find(w => String(w.workspaceId) === projectWorkspaceId)
      const selectedProjectBinding = bindings.find(binding => binding && String(binding.id) === projectBindingId)
      const bindingAccount = id => {
        const binding = bindings.find(item => item && String(item.id) === String(id))
        return binding ? (binding.displayName || binding.userId || String(id)) : String(id == null ? '' : id)
      }

      useEffect(() => {
        setWorkspaceDraft(remote.workspace || '')
        setLinkedId(remote.workspaceId || '')
        setConfirmed(null)
      }, [remote.workspace, remote.workspaceId])

      useEffect(() => {
        setParallelDraft(String(clampParallelLimit(remote.parallelLimit)))
      }, [remote.parallelLimit])

      useEffect(() => {
        handoffSeqRef.current += 1
        handoffPreviewRef.current = false
        handoffSubmitRef.current = false
        setHandoffDraft(null)
        setHandoffPreviewing(false)
        setHandoffSubmitting('')
        setHandoffError('')
      }, [sessionId])

      const phase = runtime.phase || (remote.enabled ? 'connecting' : 'disabled')
      const phaseLabel = phase === 'online' ? t('remote.status.online')
        : phase === 'connecting' ? t('remote.status.connecting')
          : phase === 'error' ? t('remote.status.error')
            : t('remote.status.disabled')

      const toggleEnabled = () => {
        void runAction('remote-enabled', 'remote-set-enabled', { enabled: !remote.enabled },
          remote.enabled ? t('remote.disabledNotice') : t('remote.enabledNotice'))
      }
      const saveWorkspace = (event) => {
        event.preventDefault()
        if (isBusy || !canSave) return
        const payload = linked ? { workspace: linked.path, workspaceId: linked.workspaceId, environmentId: linked.defaultEnvironmentId }
          : { workspace: workspaceDraft }
        setConfirmed(null)
        void runAction('remote-workspace', 'remote-set-workspace', payload, t('remote.workspace.saved'))
      }
      const generateCode = () => {
        if (isBusy) return
        void runAction('remote-code', 'remote-generate-bind-code', {}, t('remote.binding.generated'))
      }
      const cancelCode = () => {
        if (isBusy) return
        void runAction('remote-code-cancel', 'remote-cancel-bind-code', {}, null)
      }
      const confirmBinding = () => {
        if (isBusy) return
        void runAction('remote-bind-confirm', 'remote-confirm-binding', {}, t('remote.binding.confirmed'))
      }
      const rejectBinding = () => {
        if (isBusy) return
        void runAction('remote-bind-reject', 'remote-reject-binding', {}, t('remote.binding.rejected'))
      }
      const unlink = (binding) => {
        if (isBusy || !window.confirm(t('remote.confirmUnlink'))) return
        void runAction(`remote-unbind-${binding.id}`, 'remote-remove-binding', { id: binding.id }, t('remote.binding.unlinked'))
      }
      const addProject = async () => {
        if (isBusy) return
        setProjectError('')
        if (!selectedProjectWorkspace) { setProjectError(t('remote.projects.missingWorkspace')); return }
        if (!selectedProjectBinding) { setProjectError(t('remote.projects.missingBinding')); return }
        if (!/^[\u4e00-\u9fffA-Za-z0-9_-]{1,24}$/.test(projectAlias)) {
          setProjectError(t('remote.projects.invalidAlias')); return
        }
        if (projects.some(project => project?.bindingId === selectedProjectBinding.id && project.alias.toLowerCase() === projectAlias.toLowerCase())) {
          setProjectError(t('remote.projects.duplicate')); return
        }
        if (projectResume && !projectHistory) {
          setProjectError(t('remote.projects.resumeRequiresHistory')); return
        }
        const nextProjects = [...projects, {
          alias: projectAlias,
          workspaceId: selectedProjectWorkspace.workspaceId,
          environmentId: selectedProjectWorkspace.defaultEnvironmentId,
          workspace: selectedProjectWorkspace.path,
          bindingId: selectedProjectBinding.id,
          history: projectHistory,
          resume: projectHistory && projectResume,
        }]
        const parallelLimit = clampParallelLimit(parallelDraft)
        const ok = await runAction('remote-projects', 'remote-set-projects',
          { projects: nextProjects, parallelLimit }, t('remote.projects.saved'))
        if (ok) {
          setProjectAlias('')
          setProjectHistory(false)
          setProjectResume(false)
          setProjectError('')
        }
      }
      const removeProject = async index => {
        if (isBusy) return
        setProjectError('')
        const nextProjects = projects.filter((_, current) => current !== index)
        const parallelLimit = clampParallelLimit(parallelDraft)
        await runAction('remote-projects', 'remote-set-projects',
          { projects: nextProjects, parallelLimit }, t('remote.projects.saved'))
      }
      const saveParallelLimit = async () => {
        if (isBusy) return
        setProjectError('')
        const parallelLimit = clampParallelLimit(parallelDraft)
        setParallelDraft(String(parallelLimit))
        await runAction('remote-projects', 'remote-set-projects',
          { projects, parallelLimit }, t('remote.projects.saved'))
      }
      const previewHandoff = async () => {
        if (!sessionId || isBusy || handoffPreviewRef.current || handoffSubmitRef.current) return
        const requestedSession = sessionId
        const seq = ++handoffSeqRef.current
        handoffPreviewRef.current = true
        setHandoffPreviewing(true)
        setHandoffError('')
        try {
          const response = await performAssistantAction('remote-context-preview', { sessionId: requestedSession })
          if (seq !== handoffSeqRef.current || String(sessionIdRef.current) !== String(requestedSession)) return
          const outcome = response && response.outcome
          if (!outcome || String(outcome.sessionId) !== String(requestedSession)) {
            setHandoffError(t('remote.handoff.stale'))
            return
          }
          setHandoffDraft({
            sessionId: requestedSession,
            cursor: outcome.cursor,
            summary: typeof outcome.summary === 'string' ? outcome.summary : '',
            turns: outcome.turns,
            partial: Boolean(outcome.partial),
          })
        } catch (error) {
          if (seq !== handoffSeqRef.current || String(sessionIdRef.current) !== String(requestedSession)) return
          setHandoffError(error && error.code === 'network'
            ? t('error.network') : (error && error.message) || t('loadError'))
        } finally {
          if (seq === handoffSeqRef.current && String(sessionIdRef.current) === String(requestedSession)) {
            handoffPreviewRef.current = false
            setHandoffPreviewing(false)
          }
        }
      }
      const rotateHandoff = async () => {
        const draft = activeHandoffDraft
        if (!sessionId || !draft || isBusy || handoffSubmitRef.current) return
        const requestedSession = sessionId
        const seq = ++handoffSeqRef.current
        handoffPreviewRef.current = false
        handoffSubmitRef.current = true
        setHandoffPreviewing(false)
        setHandoffSubmitting('rotate')
        setHandoffError('')
        try {
          const ok = await runAction('remote-rotate', 'remote-context-rotate', {
            sessionId: requestedSession, cursor: draft.cursor, summary: draft.summary,
          }, t('remote.handoff.rotated'))
          if (seq !== handoffSeqRef.current || String(sessionIdRef.current) !== String(requestedSession)) return
          if (ok) setHandoffDraft(null)
        } finally {
          if (seq === handoffSeqRef.current && String(sessionIdRef.current) === String(requestedSession)) {
            handoffSubmitRef.current = false
            setHandoffSubmitting('')
          }
        }
      }
      const clearHandoff = async () => {
        if (!sessionId || isBusy || handoffSubmitRef.current) return
        const requestedSession = sessionId
        const seq = ++handoffSeqRef.current
        handoffPreviewRef.current = false
        handoffSubmitRef.current = true
        setHandoffPreviewing(false)
        setHandoffSubmitting('clear')
        setHandoffError('')
        try {
          const ok = await runAction('remote-clear', 'remote-context-clear', {
            sessionId: requestedSession,
          }, t('remote.handoff.cleared'))
          if (seq !== handoffSeqRef.current || String(sessionIdRef.current) !== String(requestedSession)) return
          if (ok) setHandoffDraft(null)
        } finally {
          if (seq === handoffSeqRef.current && String(sessionIdRef.current) === String(requestedSession)) {
            handoffSubmitRef.current = false
            setHandoffSubmitting('')
          }
        }
      }
      const bindingsList = (remote.bindings || []).length === 0
        ? h('p', { className: 'wa-muted' }, t('remote.binding.empty'))
        : h('ul', { className: 'wa-reminder-list' }, remote.bindings.map(binding => h('li', {
          key: binding.id, className: 'wa-reminder-row',
        },
        h('div', { className: 'wa-reminder-main' },
          h('span', { className: 'wa-reminder-title' },
            t('remote.binding.account', { account: binding.displayName || binding.userId }))),
        ActionButton({
          small: true, variant: 'ghost', disabled: isBusy,
          onClick: () => unlink(binding),
        }, t('remote.binding.unlink')))))

      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' },
          h('div', null,
            h('h2', null, t('remote.heading')),
            h('p', null, t('remote.intro')))),
        h('section', { className: 'wa-card' },
          h('div', { className: 'wa-card-head' },
            h('h3', { className: 'wa-card-title' }, t('remote.status.title')),
            h('span', { className: phase === 'error' ? 'wa-unsaved' : 'wa-meta' }, phaseLabel)),
          runtime.channelError ? h('p', { className: 'wa-notice wa-notice-error', role: 'alert' },
            t('remote.channelError', { message: runtime.channelError })) : null,
          h('p', { className: 'wa-meta' }, t('remote.cliHint')),
          h('div', { className: 'wa-form-actions' },
            ActionButton({
              variant: phase === 'online' ? 'secondary' : 'primary',
              disabled: isBusy,
              onClick: toggleEnabled,
            }, remote.enabled ? t('remote.disable') : t('remote.enable')))),

        h('section', { className: 'wa-card' },
          h('h3', { className: 'wa-card-title' }, t('remote.binding.title')),
          h('p', { className: 'wa-meta' }, t('remote.binding.intro')),
          runtime.bindCode ? h('div', { className: 'wa-remote-code-box' },
            h('div', { className: 'wa-eyebrow' }, t('remote.binding.codeLabel')),
            h('div', { className: 'wa-remote-code' }, runtime.bindCode.code),
            h('p', { className: 'wa-meta' }, t('remote.binding.expires', {
              time: formatDateTime(runtime.bindCode.expiresAt, t),
            })),
            h('div', { className: 'wa-form-actions' },
              ActionButton({ small: true, disabled: isBusy, onClick: generateCode }, t('remote.binding.regenerate')),
              ActionButton({ small: true, variant: 'ghost', disabled: isBusy, onClick: cancelCode }, t('remote.binding.cancel'))))
            : h('div', { className: 'wa-form-actions' },
              ActionButton({ variant: 'primary', disabled: isBusy, onClick: generateCode }, t('remote.binding.generate'))),
          runtime.pendingBinding ? h('div', { className: 'wa-remote-binding-request', role: 'group' },
            h('h4', null, t('remote.binding.waitingLocal')),
            h('p', { className: 'wa-meta' },
              t('remote.binding.waitingLocalHint', { userId: runtime.pendingBinding.userId })),
            h('div', { className: 'wa-form-actions' },
              ActionButton({ small: true, disabled: isBusy, onClick: rejectBinding }, t('remote.binding.reject')),
              ActionButton({ small: true, variant: 'primary', disabled: isBusy, onClick: confirmBinding }, t('remote.binding.confirm')))) : null,
          bindingsList),

        h('form', { className: 'wa-card', onSubmit: saveWorkspace },
          h('h3', { className: 'wa-card-title' }, t('remote.workspace.title')),
          h('p', { className: 'wa-meta' }, t('remote.workspace.hint')),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-native-remote' }, t('remote.native.label')),
            h('select', { id: 'wa-native-remote', className: 'wa-select', value: linkedId, disabled: isBusy,
              onChange: event => { setLinkedId(event.target.value); setConfirmed(null) } },
              h('option', { value: '' }, t('remote.native.manual')),
              linkedId && !linked ? h('option', { value: linkedId }, t('remote.native.missing')) : null,
              available.map(w => h('option', { value: w.workspaceId, key: w.workspaceId },
                w.title ? w.title + ' · ' + w.path : w.path)))),
          remote.pendingSession ? h('p', { className: 'wa-unsaved' }, t('remote.native.check')) : null,
          linkedId ? h(React.Fragment, null,
            h('p', { className: 'wa-meta' }, linked ? t('remote.native.hint') : t('remote.native.missing')),
            linked ? h('label', null, h('input', { type: 'checkbox', checked: confirmed === target, disabled: isBusy,
              onChange: event => setConfirmed(event.target.checked ? target : null) }), ' ', t('remote.native.confirm')) : null)
            :
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-remote-workspace' }, t('remote.workspace.title')),
            h('input', {
              id: 'wa-remote-workspace', className: 'wa-input', type: 'text',
              value: workspaceDraft, disabled: isBusy,
              onChange: event => setWorkspaceDraft(event.target.value),
            })),
          h('div', { className: 'wa-form-actions' },
            ActionButton({ variant: 'primary', type: 'submit', disabled: isBusy || !canSave },
              linkedId ? t('remote.native.save') : t('remote.workspace.save')))),

        h('section', { className: 'wa-card wa-stack' },
          h('h3', { className: 'wa-card-title' }, t('remote.projects.title')),
          h('p', { className: 'wa-meta' }, t('remote.projects.hint')),
          projects.length === 0
            ? h('p', { className: 'wa-muted' }, t('remote.projects.empty'))
            : h('ul', { className: 'wa-reminder-list' }, projects.map((project, index) => h('li', {
              key: (project.alias || 'project') + '-' + index, className: 'wa-reminder-row',
            },
            h('div', { className: 'wa-reminder-main' },
              h('span', { className: 'wa-reminder-title' }, project.alias),
              h('span', { className: 'wa-meta' }, (project.workspace || '') + ' · ' +
                t('remote.projects.boundUser', { user: bindingAccount(project.bindingId) })),
              h('span', { className: 'wa-meta' },
                (project.history ? t('remote.projects.flagHistory') : t('remote.projects.flagHistoryOff')) + ' · ' +
                (project.resume ? t('remote.projects.flagResume') : t('remote.projects.flagResumeOff')))),
            ActionButton({
              small: true, disabled: isBusy,
              onClick: () => {
                const paused = !remote.desktopProjects?.includes(project.workspaceId)
                void runAction('remote-hold','remote-project-desktop',{workspaceId:project.workspaceId, paused},
                  t(paused ? 'remote.projects.paused' : 'remote.projects.resumed'))
              },
            }, t(remote.desktopProjects?.includes(project.workspaceId) ? 'remote.projects.resumeRemote' : 'remote.projects.hold')),
            ActionButton({
              small: true, variant: 'ghost', disabled: isBusy,
              'aria-label': `${t('remote.projects.remove')}: ${project.alias || index + 1}`,
              onClick: () => { void removeProject(index) },
            }, t('remote.projects.remove'))))),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-project-workspace' }, t('remote.projects.workspace')),
            h('select', {
              id: 'wa-project-workspace', className: 'wa-select', value: projectWorkspaceId, disabled: isBusy,
              onChange: event => { setProjectWorkspaceId(event.target.value); setProjectError('') },
            },
            h('option', { value: '' }, t('remote.projects.workspacePlaceholder')),
            available.map(w => h('option', { key: String(w.workspaceId), value: String(w.workspaceId) },
              w.title ? w.title + ' · ' + w.path : w.path)))),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-project-binding' }, t('remote.projects.binding')),
            h('select', {
              id: 'wa-project-binding', className: 'wa-select', value: projectBindingId, disabled: isBusy,
              onChange: event => { setProjectBindingId(event.target.value); setProjectError('') },
            },
            h('option', { value: '' }, t('remote.projects.bindingPlaceholder')),
            bindings.map(binding => h('option', { key: String(binding.id), value: String(binding.id) },
              binding.displayName || binding.userId || String(binding.id))))),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-project-alias' }, t('remote.projects.alias')),
            h('input', {
              id: 'wa-project-alias', className: 'wa-input', type: 'text', value: projectAlias,
              maxLength: 24, disabled: isBusy, placeholder: t('remote.projects.aliasPlaceholder'),
              onChange: event => { setProjectAlias(event.target.value); setProjectError('') },
            })),
          h('label', null,
            h('input', {
              type: 'checkbox', checked: projectHistory, disabled: isBusy,
              onChange: event => {
                const checked = event.target.checked
                setProjectHistory(checked)
                if (!checked) setProjectResume(false)
                setProjectError('')
              },
            }), ' ', t('remote.projects.history')),
          h('label', null,
            h('input', {
              type: 'checkbox', checked: projectHistory && projectResume, disabled: isBusy || !projectHistory,
              onChange: event => {
                if (event.target.checked && !projectHistory) return
                setProjectResume(event.target.checked)
                setProjectError('')
              },
            }), ' ', t('remote.projects.resume')),
          h('p', { className: 'wa-notice wa-notice-warn', role: 'note' }, t('remote.projects.historyWarning')),
          !available.length ? h('p', { className: 'wa-meta' }, t('remote.projects.noWorkspace')) : null,
          !bindings.length ? h('p', { className: 'wa-meta' }, t('remote.projects.noBinding')) : null,
          projectError ? h('p', { className: 'wa-inline-error', role: 'alert' }, projectError) : null,
          h('div', { className: 'wa-form-actions' },
            ActionButton({ variant: 'primary', disabled: isBusy, onClick: () => { void addProject() } },
              t('remote.projects.add'))),
          h('div', { className: 'wa-field' },
            h('label', { htmlFor: 'wa-project-parallel' }, t('remote.projects.parallel')),
            h('div', { className: 'wa-row' },
              h('input', {
                id: 'wa-project-parallel', className: 'wa-input', type: 'number', min: 1, max: 5, step: 1,
                value: parallelDraft, disabled: isBusy, style: { width: '96px' },
                onChange: event => { setParallelDraft(event.target.value); setProjectError('') },
              }),
              ActionButton({ small: true, disabled: isBusy, onClick: () => { void saveParallelLimit() } },
                t('remote.projects.saveParallel')))),
          h('h4', { className: 'wa-card-title' }, t('remote.projects.commandsTitle')),
          h('p', { className: 'wa-meta' }, t('remote.projects.commandsIntro')),
          h('pre', { className: 'wa-remote-commands' }, t('remote.projects.commands'))),

        h('section', { className: 'wa-card' },
          h('h3', { className: 'wa-card-title' }, t('remote.session.title')),
          h('p', { className: 'wa-meta' }, t('remote.session.intro')),
          remote.sessionId
            ? h('div', { className: 'wa-form-actions' },
              ActionButton({ small: true, onClick: () => onOpenSession && onOpenSession() }, t('remote.session.open')))
            : h('p', { className: 'wa-muted' }, t('remote.session.none'))),

        h('section', { className: 'wa-card wa-stack' },
          h('h3', { className: 'wa-card-title' }, t('remote.handoff.title')),
          h('p', { className: 'wa-meta' }, t('remote.handoff.intro')),
          h('p', { className: 'wa-meta' }, t('remote.handoff.previewNote')),
          h('p', { className: 'wa-meta' }, t('remote.handoff.confirmNote')),
          sessionId && h('label',null,h('input',{type:'checkbox',checked:!!remote.autoContext,disabled:isBusy,
            onChange:e=>runAction('remote-auto','remote-context-auto',{sessionId,enabled:e.target.checked},t('remote.autoSaved'))}),t('remote.autoContext')),
          sessionId && h('label',null,h('input',{type:'checkbox',checked:!!remote.recall,disabled:isBusy,
            onChange:e=>runAction('recall','remote-context-recall-setting',{sessionId,enabled:e.target.checked},t('remote.autoSaved'))}),t('remote.recall')),
          remote.segments?.length>0 && ActionButton({small:true,disabled:isBusy,onClick:()=>{
            if (window.confirm(t('remote.forgetConfirm'))) void runAction('forget','remote-context-forget',{sessionId},t('remote.autoSaved'))
          }},t('remote.forget')),
          remote.segments?.length>0 && h('select',{className:'wa-input',value:history?.index??'',
            onChange:e=>{if(e.target.value===''){historyRequest.current++;setHistoryPage(null)}else void readSegment(Number(e.target.value))}},
            h('option',{value:''},t('remote.history')),remote.segments.map((id,i)=>h('option',{key:id,value:i},t('remote.history')+' #'+(remote.segments.length-i)))),
          history && h('div',{style:{maxHeight:360,overflow:'auto',whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},
            history.beforeSeq!=null && ActionButton({small:true,onClick:()=>readSegment(history.index,history.beforeSeq)},t('remote.earlier')),
            history.entries.map((e,i)=>h('p',{key:i},(e.role==='user'?'👤 ':'✦ ')+e.text))),
          !sessionId
            ? h('p', { className: 'wa-muted' }, t('remote.handoff.noSession'))
            : h(React.Fragment, null,
              hasHandoff
                ? h('div', { className: 'wa-stack' },
                  h('span', { className: 'wa-meta' }, t('remote.handoff.current')),
                  handoffSummary
                    ? h('p', {
                      className: 'wa-meta',
                      style: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
                    }, handoffSummary)
                    : h('p', { className: 'wa-muted' }, t('remote.handoff.noSummary')),
                  handoffPreviousId
                    ? h('span', { className: 'wa-meta' },
                      t('remote.handoff.previous', { session: handoffPreviousId }))
                    : null)
                : h('p', { className: 'wa-muted' }, t('remote.handoff.none')),
              h('div', { className: 'wa-form-actions' },
                ActionButton({
                  small: true,
                  disabled: isBusy || handoffPreviewing || handoffSubmitting !== '',
                  onClick: () => { void previewHandoff() },
                }, handoffPreviewing ? t('remote.handoff.previewing') : t('remote.handoff.preview')),
                ActionButton({
                  small: true, variant: 'ghost',
                  disabled: isBusy || handoffSubmitting !== '',
                  onClick: () => { void clearHandoff() },
                }, handoffSubmitting === 'clear' ? t('remote.handoff.clearing') : t('remote.handoff.clear'))),
              handoffError
                ? h('p', { className: 'wa-inline-error', role: 'alert' }, handoffError)
                : null,
              activeHandoffDraft
                ? h('div', { className: 'wa-stack' },
                  activeHandoffDraft.partial
                    ? h('p', { className: 'wa-notice wa-notice-warn', role: 'note' }, t('remote.handoff.partial'))
                    : null,
                  typeof activeHandoffDraft.turns === 'number'
                    ? h('p', { className: 'wa-meta' }, t('remote.handoff.turns', { turns: activeHandoffDraft.turns }))
                    : null,
                  h('div', { className: 'wa-field' },
                    h('label', { htmlFor: handoffSummaryId }, t('remote.handoff.summaryLabel')),
                    h('textarea', {
                      id: handoffSummaryId, maxLength:1200, className: 'wa-textarea', rows: 6,
                      value: activeHandoffDraft.summary,
                      disabled: isBusy || handoffSubmitting !== '',
                      placeholder: t('remote.handoff.summaryPlaceholder'),
                      onChange: event => {
                        const value = event.target.value
                        setHandoffDraft(previous => previous && String(previous.sessionId) === String(sessionId)
                          ? { ...previous, summary: value } : previous)
                        setHandoffError('')
                      },
                    })),
                  h('div', { className: 'wa-form-actions' },
                    ActionButton({
                      small: true,
                      disabled: isBusy || handoffSubmitting !== '',
                      onClick: () => { setHandoffDraft(null); setHandoffError('') },
                    }, t('remote.handoff.cancel')),
                    ActionButton({
                      variant: 'primary',
                      disabled: isBusy || handoffSubmitting !== '',
                      onClick: () => { void rotateHandoff() },
                    }, handoffSubmitting === 'rotate' ? t('remote.handoff.rotating') : t('remote.handoff.rotate'))))
                : null)),

        h('section', { className: 'wa-card' },
          h('h3', { className: 'wa-card-title' }, t('remote.commands.title')),
          h('p', { className: 'wa-meta' }, t('remote.commands.text')),
          h('p', { className: 'wa-meta' }, t('remote.attachments')),
          h('p', { className: 'wa-meta' }, t('remote.pending.note'))))
    }

    function syncDot(t, state) {
      return state.sync?.watch?.notify
        ? h('span', { className: 'wa-sync-dot', role: 'img', title: t('watch.alert'), 'aria-label': t('watch.alert') })
        : null
    }

    function WatchCard({ t, sync, busy, applyAction }) {
      const watch = sync.watch
      if (!watch) return h('p', { className: 'wa-meta' }, t('watch.restart'))
      const saving = Boolean(busy)
      const update = patch => applyAction('sync-options', 'sync-options', {
        enabled: watch.enabled, minutes: watch.minutes, ...patch,
      })
      const checking = busy === 'sync-check' || watch.checking
      return h('section', { className: 'wa-card wa-stack' },
        h('div', { className: 'wa-card-head' },
          h('h3', { className: 'wa-card-title' }, t('watch.title')),
          h('strong', { role: 'status', className: 'wa-sync-state wa-sync-' + watch.state },
            checking ? t('watch.checking') : t(`watch.${watch.state}`))),
        watch.error ? h('div', { className: 'wa-notice wa-notice-error' }, watch.error) : null,
        sync.syncedAt && ['unknown', 'error', 'missing'].includes(watch.state)
          ? h('div', { className: 'wa-meta' }, sync.dirty ? t('sync.dirty') : t('sync.clean')) : null,
        watch.available ? h('div', { className: 'wa-meta', style: { overflowWrap: 'anywhere' } },
          watch.url + ' · ' + watch.branch + (watch.head ? ' · ' + watch.head.slice(0, 8) : ''))
          : h('div', { className: 'wa-meta' }, t('watch.setup')),
        h('div', { className: 'wa-meta' }, t('watch.checked') + ' · ' +
          (watch.checkedAt ? formatDateTime(watch.checkedAt, t) : '—') + '　' + t('sync.last') + ' · ' +
          (sync.syncedAt ? formatDateTime(sync.syncedAt, t) : '—')),
        h('div', { className: 'wa-watch-controls' },
          h('label', null, h('input', { type: 'checkbox', checked: watch.enabled, disabled: saving,
            onChange: e => update({ enabled: e.target.checked }) }), ' ', t('watch.auto')),
          h('select', { className: 'wa-select', 'aria-label': t('watch.interval'), value: watch.minutes,
            disabled: saving || !watch.enabled, onChange: e => update({ minutes: Number(e.target.value) }) },
            [5, 15, 30, 60, 120].map(n => h('option', { key: n, value: n }, t('watch.minutes', { n })))),
          ActionButton({ small: true, disabled: saving || checking || !watch.available,
            onClick: () => applyAction('sync-check', 'sync-check', { reason: 'manual' }) }, t('watch.refresh'))),
        h('div', { className: 'wa-meta' }, t('watch.hint')))
    }

    function SyncTab({ t, state, busy, applyAction, setState }) {
      const sync = state.sync || {}
      const saved = sync.draft || {}
      const [draft, setUrl] = useState(saved.url || sync.url || '')
      const url = sync.boundUrl || draft
      const [method, setMethod] = useState(saved.method || (sync.url ? sync.url.startsWith('git@') ? 'ssh' : 'https' : 'token'))
      const auth = sync.boundUrl ? 'token' : method
      const [username, setUsername] = useState(sync.username || saved.username || '')
      const token = useRef(null)
      const [keys, setKeys] = useState(null)
      const [copy, setCopy] = useState(null)
      const [connection, setConnection] = useState('')
      const [removing, setRemoving] = useState(false)
      const [branch, setBranch] = useState(saved.branch || sync.branch || 'main')
      const [privateRepo, setPrivate] = useState(false)
      const [plan, setPlan] = useState(null)
      const locked = Boolean(busy)
      const edited = useRef(false)
      const [saveError, setSaveError] = useState('')
      useEffect(() => {
        if (!edited.current || !url.trim() || !branch.trim() || !(sync.keychainProtocol >= 3)) return
        const timer = setTimeout(async () => {
          try {
            const response = await performAssistantAction('sync-draft', { url, branch, method: auth, username })
            setState(previous => previous && ({ ...previous, sync: response.state.sync }))
            setSaveError('')
          } catch (error) { setSaveError(error.message || t('loadError')) }
        }, 450)
        return () => clearTimeout(timer)
      }, [url, branch, auth, username, sync.keychainProtocol])
      const needsRestart = auth === 'token' && !(sync.keychainProtocol >= 3)
      const canTest = !needsRestart && !locked && !sync.lockError && privateRepo && url.trim() && branch.trim()
      const ready = Boolean(canTest && (auth !== 'token' || sync.boundUrl))
      const reset = () => {
        edited.current = true
        setConnection('')
        setPrivate(false)
        setRemoving(false)
        setPlan(null)
        if (token.current) token.current.value = ''
      }
      const changeMethod = next => {
        reset()
        setMethod(next)
        setUrl(url.trim().replace(/^(https:\/\/gitee\.com\/|git@gitee\.com:)/,
          next === 'ssh' ? 'git@gitee.com:' : 'https://gitee.com/'))
      }
      const connect = async action => {
        const payload = { url, branch, privateRepo, method: auth, username }
        if (action === 'sync-bind') {
          Object.assign(payload, { username: username.trim(), token: token.current.value, confirm: true })
          token.current.value = ''
        }
        if (action === 'sync-unbind') payload.confirm = true
        setPlan(null)
        setConnection('')
        const result = await applyAction(action, action, payload)
        if (!result.ok) {
          setConnection(result.error)
          if (action === 'sync-bind') {
            try {
              const response = await fetchAssistantState()
              setState(previous => previous && ({ ...previous, sync: response.state.sync }))
              if (response.state.sync?.draft?.username) setUsername(response.state.sync.draft.username)
            } catch { /* Preserve the original authentication error. */ }
          }
          return
        }
        if (action === 'sync-unbind') {
          reset()
          setUrl(url)
          setMethod('token')
          setUsername(sync.username || username)
          return
        }
        setConnection(result.outcome.status === 'empty' ? t('sync.empty')
          : result.outcome.status === 'missing' ? t('sync.missing') : t('sync.ok'))
      }
      const scan = async () => {
        setCopy(null)
        const result = await applyAction('sync-keys', 'sync-keys', {})
        setKeys(result.ok ? result.outcome.keys : null)
      }
      const copyKey = async item => {
        try {
          await navigator.clipboard.writeText(item.key)
          setCopy({ name: item.name, done: true })
        } catch { setCopy({ name: item.name, done: false }) }
      }
      const preview = async mode => {
        setPlan(null)
        const result = await applyAction('sync-preview', 'sync-preview', { mode, url, branch, privateRepo, method: auth, username })
        if (result.ok) setPlan(result.outcome)
      }
      const confirm = async () => {
        const id = plan.id
        setPlan(null)
        await applyAction('sync-confirm', 'sync-confirm', { id, confirm: true }, t('sync.done'))
        setPrivate(false)
      }
      const field = (id, label, value, set, placeholder) => h('div', { className: 'wa-field' },
        h('label', { htmlFor: id }, label),
        h('input', { id, value, className: 'wa-input', placeholder, disabled: locked || Boolean(sync.boundUrl && id === 'wa-sync-url'), autoComplete: 'off',
          onChange: event => {
            const value = event.target.value
            reset()
            set(value)
            if (id === 'wa-sync-url' && value.startsWith('git@')) setMethod('ssh')
            if (id === 'wa-sync-url' && value.startsWith('https:') && auth === 'ssh') setMethod('https')
          } }))
      const delta = (label, counts) => h('p', { className: 'wa-meta' }, label + ' · ' + t('sync.delta', counts))
      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' }, h('div', null,
          h('h2', null, t('sync.title')), h('p', null, t('sync.intro')))),
        h(WatchCard, { t, sync, busy, applyAction }),
        h('section', { className: 'wa-card wa-stack' },
          sync.revision ? h('div', { className: 'wa-meta' }, sync.url + ' · ' + sync.branch + ' · ' + sync.revision.slice(0, 8)) : null,
          saveError ? h('p', { role: 'alert', className: 'wa-meta' }, saveError) : null,
          needsRestart ? h('p', { role: 'alert', className: 'wa-notice wa-notice-error' }, t('sync.restart')) : null,
          sync.lockError ? h('p', { role: 'alert' }, sync.lockError) : null,
          sync.boundUrl ? h('div', { className: 'wa-card-head' },
            h('strong', null, t('sync.bound') + ' · ' + sync.username),
            ActionButton({ disabled: locked, onClick: () => setRemoving(!removing) },
              removing ? t('sync.cancel') : t('sync.unbind'))) :
            h('label', { className: 'wa-field' }, t('sync.auth'),
              h('select', { className: 'wa-select', value: auth, disabled: locked, onChange: e => changeMethod(e.target.value) },
                h('option', { value: 'token' }, t('sync.pat')),
                h('option', { value: 'ssh' }, 'SSH'),
                h('option', { value: 'https' }, t('sync.system')))),
          removing && sync.boundUrl ? ActionButton({ disabled: locked, onClick: () => connect('sync-unbind') }, t('sync.remove')) : null,
          field('wa-sync-url', t('sync.url'), url, setUrl, auth === 'ssh' ? 'git@gitee.com:owner/repo.git' : 'https://gitee.com/owner/repo.git'),
          field('wa-sync-branch', t('sync.branch'), branch, setBranch, 'main'),
          !sync.boundUrl && auth === 'token' ? h('div', { className: 'wa-stack' },
            h('p', { className: 'wa-meta' }, t('sync.guide')),
            field('wa-login', t('sync.login'), username, setUsername, ''),
            h('label', { className: 'wa-field' }, t('sync.secret'),
              h('input', { ref: token, type: 'password', autoComplete: 'new-password', className: 'wa-input', disabled: locked || needsRestart }))) : null,
          auth === 'https' ? h('p', { className: 'wa-meta' }, t('sync.https')) : null,
          auth === 'ssh' ? h('div', { className: 'wa-stack' },
            h('p', { className: 'wa-meta' }, t('sync.ssh')),
            ActionButton({ disabled: locked, onClick: scan }, t('sync.scan')),
            keys && !keys.length ? h('p', { className: 'wa-meta' }, t('sync.none')) : null,
            (keys || []).map(item => h('div', { key: item.name },
              h('div', { className: 'wa-meta', style: { overflowWrap: 'anywhere' } }, item.name + ' · ' + item.fingerprint),
              ActionButton({ onClick: () => copyKey(item) }, copy?.name === item.name && copy.done ? t('sync.copied') : t('sync.copy')),
              copy?.name === item.name && !copy.done ? h('label', { className: 'wa-field' }, t('sync.manual'),
                h('textarea', { readOnly: true, value: item.key, onFocus: e => e.target.select() })) : null))) : null,
          h('label', { className: 'wa-meta' }, h('input', { type: 'checkbox', checked: privateRepo, disabled: locked,
            onChange: e => { setPrivate(e.target.checked); setPlan(null) } }), ' ', t('sync.private')),
          h('div', { className: 'wa-form-actions' },
            auth === 'token' && !sync.boundUrl
              ? ActionButton({ disabled: !canTest || !username.trim(), onClick: () => connect('sync-bind') }, t('sync.bind'))
              : ActionButton({ disabled: !canTest, onClick: () => connect('sync-test') }, t('sync.test')),
            ActionButton({ disabled: !ready, onClick: () => preview('pull') }, t('sync.pull')),
            ActionButton({ variant: 'primary', disabled: !ready, onClick: () => preview('push') }, t('sync.push')))),
        connection ? h('p', { role: 'status', className: 'wa-meta' }, connection) : null,
        sync.backup ? h('section', { className: 'wa-card' },
          h('p', { className: 'wa-meta' }, t('sync.backup') + ' · ' + formatDateTime(Number(sync.backup.split('-')[2]), t)),
          ActionButton({ disabled: locked, onClick: () => preview('restore') }, t('sync.restore'))) : null,
        locked ? h('p', { role: 'status', className: 'wa-meta' }, t('sync.pending')) : null,
        plan ? h('section', { className: 'wa-card', 'aria-live': 'polite' },
          h('h3', { className: 'wa-card-title' }, plan.mode === 'push' ? t('sync.upload') : t('sync.replace')),
          plan.revision ? h('p', { className: 'wa-meta' }, t('sync.rev') + ' · ' + plan.revision.slice(0, 8)) : null,
          h('p', { className: 'wa-meta' }, plan.changes.profile ? t('sync.changed') : t('sync.same')),
          delta(t('sync.memories'), plan.changes.memories), delta(t('sync.goals'), plan.changes.goals),
          h('details', { className: 'wa-meta' },
            h('summary', null, t('sync.inspect')),
            h('pre', { style: { maxHeight: '260px', overflow: 'auto', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } },
              JSON.stringify(plan.snapshot, null, 2))),
          h('div', { className: 'wa-form-actions' },
            ActionButton({ disabled: locked, onClick: () => setPlan(null) }, t('sync.cancel')),
            ActionButton({ variant: 'primary', disabled: locked, onClick: confirm },
              plan.mode === 'push' ? t('sync.confirmPush') : plan.mode === 'pull' ? t('sync.confirmPull') : t('sync.confirmRestore')))) : null)
    }

    function TaskCenter({ t, state, sessions, workspaces, uiWorkspace, busy, runAction, applyAction, onOpenSession, onOpenPendingMemory, setState }) {
      const [items, setItems] = useState(null)
      const [filter, setFilter] = useState('all')
      const [selected, setSelected] = useState(null)
      const [detail, setDetail] = useState(null)
      const [confirming, setConfirming] = useState('')
      const [error, setError] = useState('')
      const [refresh, setRefresh] = useState(0)
      const [experience, setExperience] = useState(null)
      const [experienceBusy, setExperienceBusy] = useState(false)
      const [saved, setSaved] = useState(null)
      const selectedRef = useRef(null)
      const experienceRequest = useRef(0)
      const taskRefs = useRef(new Map())
      const locateTaskRef = useRef(false)
      const supported = typeof state.remoteRuntime?.taskCount === 'number'
      useEffect(() => {
        if (!supported) return
        let stopped = false
        let timer
        const load = async () => {
          try {
            const response = await performAssistantAction('remote-task-list', {})
            if (stopped) return
            setItems(response.outcome)
            const taskCount = response.outcome.filter(task => task.active).length
            setState(prev => !prev || prev.remoteRuntime?.taskCount === taskCount ? prev
              : { ...prev, remoteRuntime: { ...prev.remoteRuntime, taskCount } })
            setError(response.warning || '')
          } catch (err) { if (!stopped) setError(err.message) }
          if (!stopped) timer = setTimeout(load, 2500)
        }
        void load()
        return () => { stopped = true; clearTimeout(timer) }
      }, [refresh, supported])
      const row = items?.find(task => task.id === selected)
      useEffect(() => {
        selectedRef.current = selected
        experienceRequest.current += 1
        setExperience(null)
        setExperienceBusy(false)
        setSaved(null)
        setError('')
      }, [selected])
      useEffect(() => {
        setDetail(null)
        setConfirming('')
        if (!row) return
        let stopped = false
        performAssistantAction('remote-task-detail', { id: row.id }).then(response => {
          if (!stopped) setDetail(response.outcome)
        }).catch(err => { if (!stopped) setError(err.message) })
        return () => { stopped = true }
      }, [row?.id, row?.status, row?.updatedAt])
      useEffect(() => {
        if (!locateTaskRef.current || selected == null) return
        const node = taskRefs.current.get(selected)
        if (node && typeof node.scrollIntoView === 'function') {
          node.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        }
        locateTaskRef.current = false
      }, [selected, detail?.id])
      if (!supported) return h('p', { className: 'wa-meta' }, t('tasks.restart'))
      const groups = ['all', 'active', 'attention', 'completed', 'cancelled']
      const group = task => ['completed', 'cancelled'].includes(task.status) ? task.status
        : task.status === 'waiting' || !task.active ? 'attention' : 'active'
      const matches = key => (items || []).filter(item => key === 'all' || group(item) === key)
      const WAIT_REASONS = ['limit', 'conflict', 'primary', 'cooldown']
      const clampParallelLimit = value => {
        const number = Math.trunc(Number(value))
        if (!Number.isFinite(number)) return 1
        return Math.min(5, Math.max(1, number))
      }
      const parallelLimit = clampParallelLimit(state.remote?.parallelLimit)
      const projectBoard = []
      const boardByAlias = new Map()
      for (const task of items || []) {
        if (!task || !task.active) continue
        const alias = typeof task.projectAlias === 'string' ? task.projectAlias.trim() : ''
        if (!alias) continue
        let entry = boardByAlias.get(alias)
        if (!entry) {
          entry = { alias, tasks: [], running: 0, queued: 0, waiting: 0 }
          boardByAlias.set(alias, entry)
          projectBoard.push(entry)
        }
        entry.tasks.push(task)
        if (['preparing', 'running', 'waiting', 'delivering'].includes(task.status)) entry.running += 1
        if (task.status === 'queued' || WAIT_REASONS.includes(task.waitReason)) entry.queued += 1
        if (task.status === 'waiting') entry.waiting += 1
      }
      const action = async (kind, id) => {
        if (confirming !== kind) { setConfirming(kind); return }
        setConfirming('')
        await runAction('task-action', 'remote-task-' + kind, { id })
        setRefresh(n => n + 1)
      }
      const sendFile = async (id, number) => {
        if (confirming !== 'file-' + number) { setConfirming('file-' + number); return }
        setConfirming('')
        await runAction('task-file', 'remote-task-send', { id, number, confirm: true }, t('tasks.sent'))
      }
      const chooseTask = id => {
        selectedRef.current = id
        setSelected(id)
        setConfirming('')
        setError('')
      }
      const locateTask = id => {
        setFilter('all')
        if (selected === id) {
          const node = taskRefs.current.get(id)
          if (node && typeof node.scrollIntoView === 'function') {
            node.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
          }
          return
        }
        locateTaskRef.current = true
        chooseTask(id)
      }
      const openExperience = async task => {
        if (!detail || detail.id !== task.id || experienceBusy) return
        const id = task.id
        const token = ++experienceRequest.current
        setExperienceBusy(true)
        setError('')
        setSaved(null)
        try {
          const response = await performAssistantAction('task-experience-draft', { id })
          if (token !== experienceRequest.current || selectedRef.current !== id) return
          const outcome = response.outcome || {}
          setExperience({
            id,
            draft: typeof outcome.draft === 'string' ? outcome.draft : '',
            project: outcome.project || null,
            limit: typeof outcome.limit === 'number' ? outcome.limit : 280,
            local: outcome.local !== false,
            alreadySaved: Boolean(outcome.alreadySaved),
            libraryKey: typeof outcome.libraryKey === 'string' ? outcome.libraryKey : '',
          })
        } catch (err) {
          if (token === experienceRequest.current && selectedRef.current === id) setError(err.message)
        } finally {
          if (token === experienceRequest.current) setExperienceBusy(false)
        }
      }
      const cancelExperience = () => {
        experienceRequest.current += 1
        setExperience(null)
        setExperienceBusy(false)
      }
      const confirmExperience = async task => {
        const current = experience
        if (!current || current.id !== task.id || experienceBusy || Boolean(busy) || current.alreadySaved) return
        const content = current.draft.trim()
        if (content.length < 2 || content.length > current.limit) {
          setError(t('tasks.experienceInvalid'))
          return
        }
        const taskId = task.id
        setExperienceBusy(true)
        setError('')
        const result = await applyAction('task-experience', 'task-experience-save',
          { id: taskId, content, confirm: true },
          t('tasks.experienceSaved', { name: current.project?.name || '', id: taskId }))
        if (selectedRef.current === taskId) {
          setExperienceBusy(false)
          if (result.ok) {
            setExperience(null)
            setSaved({
              id: taskId,
              name: current.project?.name || '',
              libraryKey: result.outcome?.libraryKey || current.libraryKey || '',
            })
          }
        }
      }
      const renderDetail = task => {
        if (!detail || detail.id !== task.id) return h('p', { className: 'wa-meta' }, t('tasks.loading'))
        const kind = detail.active ? 'stop' : detail.canRetry ? 'retry' : ''
        const label = detail.active ? t('tasks.stop') : detail.status === 'paused' ? t('tasks.resume')
          : detail.status === 'undelivered' ? t('tasks.resend') : t('tasks.retry')
        const canExperience = detail.status === 'completed' && !detail.input
          && typeof detail.result === 'string' && detail.result.trim().length > 0
        const exp = experience && experience.id === task.id && detail.id === task.id ? experience : null
        const usage = detail.usage
        const inputTokens = usage && Number.isFinite(usage.inputTokens) ? usage.inputTokens : null
        const addedTokens = usage && Number.isFinite(usage.addedTokens) ? usage.addedTokens : null
        const interfaceNames = ['list', 'events', 'create', 'searchStream', 'rename']
        const interfaces = detail.sessionController?.methods
        const projectAlias = detail.projectAlias || task.projectAlias
        const batchId = detail.batchId || task.batchId
        return h('div', { className: 'wa-task-body' },
          h('p', { className: 'wa-meta' }, detail.workspace + ' · ' + t('tasks.attempts', { n: detail.attempts }) +
            (detail.startedAt ? ' · ' + t('tasks.started', { time: formatDateTime(detail.startedAt, t) }) : '') +
            ' · ' + t('tasks.updated', { time: formatDateTime(detail.updatedAt, t) }) +
            (projectAlias ? ' · ' + t('tasks.projectAlias', { alias: projectAlias }) : '') +
            (batchId ? ' · ' + t('tasks.batchId', { id: batchId }) : '')),
          h('section', { className: 'wa-task-usage' },
            h('strong', null, t('tasks.usage')),
            inputTokens !== null
              ? h('p', { className: 'wa-meta' }, t('tasks.usageInput', { n: inputTokens }))
              : h('p', { className: 'wa-meta' }, t('tasks.usagePending')),
            addedTokens !== null
              ? h('p', { className: 'wa-meta' }, t('tasks.usageAdded', { n: addedTokens }))
              : null,
            h('p', { className: 'wa-meta' }, t('tasks.usageHost'))),
          interfaces ? h('details', { className: 'wa-task-interfaces wa-meta' },
            h('summary', null, t('tasks.sessionController')),
            h('p', { className: 'wa-meta' }, t('tasks.interfaceLabel', {
              items: interfaceNames.map(name => name + ' ' + (interfaces[name]
                ? t('tasks.interfacePresent') : t('tasks.interfaceAbsent'))).join(' · '),
            })),
            h('p', { className: 'wa-meta' }, t('tasks.sessionControllerNote'))) : null,
          h('strong', null, detail.input ? t('tasks.received') : t('tasks.prompt')),
          h('pre', null, detail.input ? detail.workspace + '/Feishu-Inbox/' + detail.id + '/' + detail.input.name : detail.text),
          detail.sourceIds?.length ? h('p', { className: 'wa-meta' },
            t('tasks.inputs') + ' · ' + detail.sourceIds.map(id => '#' + id).join(', ')) : null,
          detail.files?.length ? h('section', { className: 'wa-task-files' },
            h('strong', null, t('tasks.outputs')),
            h('div', { className: 'wa-meta' }, detail.workspace + '/Feishu-Outbox/' + detail.id + '/' + detail.outputDir),
            detail.recipient ? h('div', { className: 'wa-meta' }, t('tasks.recipient') + ' · ' + detail.recipient) : null,
            detail.files.map((file, i) => h('div', { className: 'wa-card-head', key: file.name },
              h('span', null, (i + 1) + '. ' + file.name + ' · ' + Math.ceil(file.size / 1024) + ' KB'),
              ActionButton({ small: true, disabled: Boolean(busy) || task.active || !detail.recipient, onClick: () => sendFile(detail.id, i + 1) },
                confirming === 'file-' + (i + 1) ? t('tasks.sendConfirm') : t('tasks.send'))))) : null,
          detail.result ? h('div', null, h('strong', null, t('tasks.result')), h('pre', null, detail.result)) : null,
          canExperience ? h('div', { className: 'wa-experience' },
            h('div', { className: 'wa-form-actions' },
              ActionButton({ small: true, disabled: Boolean(busy) || experienceBusy || Boolean(exp),
                onClick: () => openExperience(task) }, t('tasks.experience'))),
            exp ? h('section', { className: 'wa-card wa-stack' },
              h('strong', null, t('tasks.experienceTitle')),
              h('p', { className: 'wa-meta' }, t('tasks.experienceHint')),
              h('p', { className: 'wa-meta' }, t('tasks.experienceSource', { id: task.id })),
              exp.project ? h('p', { className: 'wa-meta' }, t('tasks.experienceProject', { name: exp.project.name + ' · ' + exp.project.cwd })) : null,
              h('p', { className: 'wa-meta' }, t('tasks.experienceLocal')),
              exp.alreadySaved ? h('p', { className: 'wa-notice wa-notice-error' }, t('tasks.experienceAlready')) : null,
              h('textarea', {
                className: 'wa-textarea', rows: 4, value: exp.draft,
                minLength: 2, maxLength: exp.limit, disabled: experienceBusy || Boolean(busy),
                placeholder: t('tasks.experiencePlaceholder'),
                'aria-label': t('tasks.experienceTitle'),
                onChange: e => setExperience(current => current && current.id === task.id
                  ? { ...current, draft: e.target.value } : current),
              }),
              h('p', { className: 'wa-meta' }, t('tasks.experienceLimit', { n: exp.draft.length })),
              h('div', { className: 'wa-form-actions' },
                ActionButton({ small: true, disabled: experienceBusy || Boolean(busy), onClick: cancelExperience },
                  t('common.cancel')),
                ActionButton({ small: true, variant: 'primary',
                  disabled: experienceBusy || Boolean(busy) || exp.alreadySaved
                    || exp.draft.trim().length < 2 || exp.draft.trim().length > exp.limit,
                  onClick: () => confirmExperience(task) }, t('tasks.experienceConfirm')))) : null,
            saved && saved.id === task.id ? h('div', { className: 'wa-notice' },
              h('span', null, t('tasks.experienceSaved', { name: saved.name, id: saved.id })),
              onOpenPendingMemory ? ActionButton({ small: true, onClick: () => onOpenPendingMemory(saved.libraryKey) },
                t('tasks.experienceGoMemory')) : null) : null) : null,
          detail.total ? h('p', { className: 'wa-meta' }, t('tasks.delivery', detail)) : null,
          detail.error ? h('p', { className: 'wa-notice wa-notice-error' }, detail.error) : null,
          detail.status === 'uncertain' ? h('p', { className: 'wa-unsaved' }, t('tasks.verify')) : null,
          h('div', { className: 'wa-form-actions' },
            detail.sessionId && projectAlias && !detail.active && uiWorkspace?.openSession
              ? ActionButton({ small:true, onClick: async () => {
                try {
                  const snapshot = workspaces.list.getSnapshot()
                  const list = sessions.list.getSnapshot()
                  const expected = { workspaceId:detail.workspaceId, defaultEnvironmentId:detail.environmentId, path:detail.workspace }
                  const check = validateNativeOpenSession(snapshot,list,detail.workspaceId,detail.sessionId,expected)
                  if (!check.ok) return setError(t('native.notVisible'))
                  await uiWorkspace.openSession(detail.sessionId)
                } catch { setError(t('native.navigationUnavailable')) }
              } }, t('native.open')) : null,
            detail.sessionId && !projectAlias
              ? ActionButton({ small: true, onClick: () => onOpenSession(detail.sessionId) }, t('tasks.session')) : null,
            confirming ? ActionButton({ small: true, onClick: () => setConfirming('') }, t('sync.cancel')) : null,
            kind ? ActionButton({ small: true, disabled: Boolean(busy), variant: confirming ? 'primary' : 'secondary',
              onClick: () => action(kind, detail.id) }, confirming === kind ? t('tasks.confirm') + ' · ' + label : label) : null))
      }
      const visible = matches(filter)
      const renderBoard = () => {
        if (!projectBoard.length) return null
        const running = projectBoard.reduce((sum, entry) => sum + entry.running, 0)
        return h('section', { className: 'wa-card wa-task-board', 'aria-label': t('tasks.board.title') },
          h('div', { className: 'wa-card-head' },
            h('h3', { className: 'wa-card-title' }, t('tasks.board.title')),
            h('span', { className: 'wa-badge wa-badge-accent' },
              t('tasks.board.summary', { running, limit: parallelLimit }))),
          h('div', { className: 'wa-task-board-grid' },
            projectBoard.map(entry => h('article', { key: entry.alias, className: 'wa-task-board-project' },
              h('div', { className: 'wa-task-board-head' },
                h('strong', { className: 'wa-task-board-alias' }, entry.alias),
                h('span', { className: 'wa-task-board-stats' },
                  h('span', { className: 'wa-badge wa-badge-accent' },
                    t('tasks.board.running', { running: entry.running, limit: parallelLimit })),
                  h('span', { className: 'wa-badge' }, t('tasks.board.queued', { n: entry.queued })),
                  h('span', { className: 'wa-badge ' + (entry.waiting ? 'wa-badge-warn' : 'wa-badge-muted') },
                    t('tasks.board.waiting', { n: entry.waiting })))),
              h('div', { className: 'wa-task-board-tasks' },
                entry.tasks.map(task => {
                  const reason = WAIT_REASONS.includes(task.waitReason) ? task.waitReason : ''
                  const statusKey = ['queued', 'preparing', 'running', 'waiting', 'delivering'].includes(task.status)
                    ? task.status : ''
                  return h('button', {
                    key: task.id, type: 'button', className: 'wa-task-board-item',
                    'aria-pressed': selected === task.id,
                    title: task.title || undefined,
                    onClick: () => locateTask(task.id),
                  },
                  h('span', { className: 'wa-task-board-id' }, '#' + task.id),
                  h('span', { className: 'wa-task-board-status' },
                    statusKey ? t(`tasks.${statusKey}`) : String(task.status || '')),
                  reason ? h('span', { className: 'wa-badge wa-badge-warn' },
                    t(`tasks.waitReason.${reason}`)) : null)
                }))))))
      }
      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' },
          h('div', null, h('p', null, t('tasks.intro'))),
          ActionButton({ small: true, onClick: () => setRefresh(n => n + 1) }, t('tasks.refresh'))),
        renderBoard(),
        h('div', { className: 'wa-chip-row' }, groups.map(key => h('button', {
          type: 'button', key, className: 'wa-chip', 'aria-pressed': filter === key,
          onClick: () => { setFilter(key); chooseTask(null) },
        }, t(`tasks.${key}`) + ' ' + matches(key).length))),
        error ? h('div', { className: 'wa-notice wa-notice-error', role: 'alert' }, error) : null,
        !visible.length ? h('div', { className: 'wa-card wa-meta' }, !items ? t('tasks.loading')
          : items.length ? t('tasks.noMatch') : t('tasks.none')) : null,
        visible.map(task => h('section', {
          className: 'wa-card wa-task', key: task.id,
          ref: node => { if (node) taskRefs.current.set(task.id, node); else taskRefs.current.delete(task.id) },
        },
          h('button', { type: 'button', className: 'wa-task-head', 'aria-expanded': selected === task.id,
            onClick: () => chooseTask(selected === task.id ? null : task.id) },
            h('span', { className: 'wa-task-copy' }, h('span', { className: 'wa-meta' },
              '#' + task.id + ' · ' + t('tasks.local') + ' · ' + formatDateTime(task.createdAt, t) +
              (task.projectAlias ? ' · ' + t('tasks.projectAlias', { alias: task.projectAlias }) : '') +
              (task.batchId ? ' · ' + t('tasks.batchId', { id: task.batchId }) : '')),
            h('strong', null, task.title)),
            h('span', { className: 'wa-task-status wa-task-' + group(task) }, t(`tasks.${task.status}`)),
            h('span', { 'aria-hidden': true }, selected === task.id ? '−' : '+')),
          selected === task.id ? renderDetail(task) : null)))
    }

    function SettingsView(props) {
      const {
        t, state, view, onSelectView, busy, runAction, notice, setNotice,
        memoryFilter, setMemoryFilter, memoryLibrary, setMemoryLibrary, onBack, onReviewReminder, reminderPrefill,
        onOpenRemoteSession,
      } = props
      const pendingCount = state.summary ? state.summary.pendingMemories : 0
      const tabs = [
        { id: 'spaces', label: '工作空间', badge: 0 },
        { id: 'tasks', label: t('tasks.title'), badge: state.remoteRuntime?.taskCount || 0 },
        { id: 'memory', label: t('tab.memory'), badge: pendingCount },
        { id: 'growth', label: t('tab.growth'), badge: 0 },
        { id: 'settings', label: t('tab.settings'), badge: 0 },
        { id: 'reminders', label: t('tab.reminders'), badge: 0 },
        { id: 'sync', label: t('tab.sync'), badge: 0 },
        { id: 'remote', label: t('tab.remote'), badge: state.remoteRuntime && state.remoteRuntime.pendingBinding ? 1 : 0 },
      ]
      let panel
      if (view === 'spaces') {
        panel = h('div', { className: 'wa-stack' },
          h(Spaces, {state,runAction,busy,t}),
          h(NativeWorkspaceBrowser, {
            t, linkedRemote: state.remote, sessions: props.sessions, workspaces: props.workspaces, uiWorkspace: props.uiWorkspace,
          }))
      } else if (view === 'tasks') {
        panel = h(TaskCenter, {
          sessions:props.sessions, workspaces:props.workspaces, uiWorkspace:props.uiWorkspace,
          t, state, busy, runAction, applyAction: props.applyAction, setState: props.setState, onOpenSession: onOpenRemoteSession,
          onOpenPendingMemory: libraryKey => {
            setMemoryFilter('pending')
            setMemoryLibrary(typeof libraryKey === 'string' ? libraryKey : '')
            onSelectView('memory')
          },
        })
      } else if (view === 'memory') {
        panel = h(MemoryCenter, {
          t, state, busy, runAction, filter: memoryFilter, setFilter: setMemoryFilter,
          applyAction:props.applyAction,
          initialLibrary: memoryFilter === 'pending'
            ? (memoryLibrary || '')
            : state.conversations.find(c => c.id === props.activeId)?.project?.key,
        })
      } else if (view === 'growth') {
        panel = h(GrowthTab, { t, state, busy, runAction, onReviewReminder })
      } else if (view === 'settings') {
        panel = h(SettingsTab, { t, state, busy, runAction })
      } else if (view === 'sync') {
        panel = h(SyncTab, { t, state, busy, applyAction: props.applyAction, setState: props.setState })
      } else if (view === 'remote') {
        panel = h(RemoteTab, { t, state, busy, runAction, workspaces: props.workspaces, onOpenSession: onOpenRemoteSession })
      } else {
        panel = h(RemindersTab, {
          key: reminderPrefill ? JSON.stringify(reminderPrefill) : 'blank',
          t, state, busy, runAction, prefill: reminderPrefill,
        })
      }
      return h('div', { className: 'wa-root wa-page' },
        h('div', { className: 'wa-shell' },
          h('header', { className: 'wa-heading' },
            h('div', { className: 'wa-heading-copy' },
              h('div', { className: 'wa-eyebrow' }, t('title')),
              h('h1', null, view === 'tasks' ? t('tasks.title') : t('settings.title')),
              view === 'tasks' ? null : h('p', { className: 'wa-subtitle' }, t('subtitle'))),
            h('div', { className: 'wa-heading-actions' },
              ActionButton({ variant: 'primary', onClick: onBack }, t('settings.back')))),
          h('nav', { className: 'wa-tabs', 'aria-label': t('tabs') },
            tabs.map(item => h('button', {
              key: item.id, type: 'button', className: 'wa-tab',
              'aria-current': view === item.id ? 'true' : undefined,
              onClick: () => onSelectView(item.id),
            }, item.label, item.id === 'sync' ? syncDot(t, state) : null, item.badge > 0 ? h('span', { className: 'wa-tab-badge' }, String(item.badge)) : null))),
          h('div', { className: 'wa-notice-slot' },
            notice ? h(NoticeBar, { t, notice, onClose: () => setNotice(null) }) : null),
          h('section', { className: 'wa-panel', 'aria-label': t('settings.title') }, panel)))
    }

    function WorkAssistantChatPage(props) {
      const t = props.t
      const sessions = props.sessions
      const workspaces = props.workspaces
      const uiSession = props.uiSession
      const uiWorkspace = props.uiWorkspace
      const remote = props.remote
      const [state, setState] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState('')
      const [busy, setBusy] = useState('')
      const [notice, setNotice] = useState(null)
      const [view, setView] = useState('chat')
      const [activeId, setActiveId] = useState(null)
      useEffect(()=>{
        if (activeId && state?.remote?.segments?.includes(activeId)) setActiveId(state.remote.sessionId)
      },[state,activeId])
      const [draft, setDraft] = useState('')
      const [memoryFilter, setMemoryFilter] = useState('all')
      const [memoryLibrary, setMemoryLibrary] = useState('')
      const [reminderPrefill, setReminderPrefill] = useState(null)
      const busyRef = useRef(false)
      const selectionInitialized = useRef(false)
      const remoteEnabled = Boolean(state && state.remote && state.remote.enabled)

      const load = useCallback(async () => {
        setLoading(true)
        setLoadError('')
        try {
          const response = await fetchAssistantState()
          const next = response.state
          setState(next)
          if (next.notice) setNotice({ kind: 'error', text: next.notice })
          return { ok: true }
        } catch (error) {
          const message = error && error.code === 'network'
            ? t('error.network')
            : (error && error.message) || t('loadError')
          setLoadError(message)
          return { ok: false, message }
        } finally {
          setLoading(false)
        }
      }, [t])

      useEffect(() => { void load() }, [load])

      const watch = state?.sync?.watch
      const autoCheck = Boolean(watch?.enabled && watch.available)
      const inSync = view === 'sync'
      const refreshVersion = useCallback(async reason => {
        if (busyRef.current) return
        try {
          const { state: next } = await performAssistantAction('sync-check', { reason })
          if (busyRef.current) return
          setState(prev => {
            const old = prev?.sync?.watch
            const fresh = next.sync?.watch
            if (!old || !fresh || old.url !== fresh.url || old.branch !== fresh.branch ||
              old.enabled !== fresh.enabled || old.minutes !== fresh.minutes ||
              (old.checkedAt && fresh.checkedAt && old.checkedAt > fresh.checkedAt)) return prev
            return { ...prev, sync: { ...prev.sync, watch: fresh, dirty: next.sync.dirty } }
          })
        } catch {
          setState(prev => prev?.sync?.watch ? { ...prev, sync: { ...prev.sync,
            watch: { ...prev.sync.watch, checking: false, state: 'error' } } } : prev)
        }
      }, [])
      useEffect(() => {
        if (autoCheck && !inSync) void refreshVersion('open')
      }, [autoCheck, watch?.minutes, watch?.url, watch?.branch, refreshVersion])
      useEffect(() => {
        if (inSync && autoCheck) void refreshVersion('open')
      }, [inSync, autoCheck, watch?.minutes, watch?.url, watch?.branch, refreshVersion])
      useEffect(() => {
        if (!autoCheck) return
        // The Host also checks while the panel is closed. Reuse that result
        // when it is fresher, and retry shortly if another action was busy.
        const due = Date.parse(watch.checkedAt || '') + watch.minutes * 60000
        const delay = Number.isFinite(due) ? Math.max(15000, due - Date.now() + 1000) : 30000
        let timer
        const tick = () => { void refreshVersion('due') }
        const first = setTimeout(() => {
          tick()
          timer = setInterval(tick, 60000)
        }, delay)
        return () => { clearTimeout(first); clearInterval(timer) }
      }, [autoCheck, watch?.checkedAt, watch?.minutes, refreshVersion])

      useEffect(() => {
        if (view !== 'remote' && !(view === 'chat' && remoteEnabled)) return undefined
        let stopped = false
        const refresh = async () => {
          try {
            const response = await fetchAssistantState()
            if (!stopped) setState(response.state)
          } catch {}
        }
        const timer = setInterval(() => { void refresh() }, 1500)
        void refresh()
        return () => {
          stopped = true
          clearInterval(timer)
        }
      }, [view, remoteEnabled])

      useEffect(() => {
        if (!notice || notice.kind !== 'success') return undefined
        const timer = setTimeout(() => setNotice(null), 4800)
        return () => clearTimeout(timer)
      }, [notice])

      useEffect(() => {
        if (!state || selectionInitialized.current) return
        selectionInitialized.current = true
        const conversations = state.conversations.slice()
          .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
        if (conversations.length > 0) setActiveId(conversations[0].id)
      }, [state])

      const applyAction = useCallback(async (key, action, payload, successMessage) => {
        if (busyRef.current) return { ok: false, error: t('loadError') }
        busyRef.current = true
        setBusy(key)
        setNotice(null)
        try {
          const response = await performAssistantAction(action, payload)
          const next = response.state
          setState(next)
          if (successMessage) {
            const text = typeof successMessage === 'function'
              ? successMessage(next, response.outcome)
              : successMessage
            if (text) setNotice({ kind: 'success', text })
          }
          return { ok: true, state: next, outcome: response.outcome }
        } catch (error) {
          const message = error && error.code === 'network'
            ? t('error.network')
            : (error && error.message) || t('loadError')
          setNotice({ kind: 'error', text: message })
          if (action === 'sync-preview' || action === 'sync-confirm') {
            try {
              const response = await fetchAssistantState()
              setState(previous => previous && ({ ...previous, sync: response.state.sync }))
            } catch { /* Preserve the original error. */ }
          }
          return { ok: false, error: message }
        } finally {
          busyRef.current = false
          setBusy('')
        }
      }, [t])

      const runAction = useCallback(async (key, action, payload, successMessage) => {
        return (await applyAction(key, action, payload, successMessage)).ok
      }, [applyAction])

      const openSettings = useCallback((target = 'memory') => {
        if (target === 'memory') setMemoryFilter('all')
        setMemoryLibrary('')
        setReminderPrefill(null)
        setNotice(null)
        setView(target)
      }, [])
      const openPendingMemory = useCallback(libraryKey => {
        setMemoryFilter('pending')
        setMemoryLibrary(typeof libraryKey === 'string' ? libraryKey : '')
        setReminderPrefill(null)
        setNotice(null)
        setView('memory')
      }, [])
      const openReviewReminder = useCallback((goal) => {
        setReminderPrefill({
          title: t('growth.reminderTitle', { title: goal.title }),
          note: t('growth.reminderNote', { title: goal.title }),
          repeat: 'daily',
          time: '20:00',
        })
        setNotice(null)
        setView('reminders')
      }, [t])
      const selectSettingsView = useCallback((nextView) => {
        if (nextView !== 'reminders') setReminderPrefill(null)
        setNotice(null)
        setView(nextView)
      }, [])
      const backToChat = useCallback(() => {
        setReminderPrefill(null)
        setNotice(null)
        setView('chat')
      }, [])
      const openRemoteSession = useCallback(id => {
        const sessionId = id || state?.remote?.sessionId
        if (!sessionId) return
        setActiveId(sessionId)
        setNotice(null)
        setView('chat')
      }, [state])
      if (!state && loading) {
        return h('div', { className: 'wa-root wa-page' },
          h('div', { className: 'wa-shell' },
            h('div', { className: 'wa-loading', role: 'status' },
              h('span', { className: 'wa-spinner', 'aria-hidden': true }),
              h('span', null, t('loading')))))
      }
      if (!state) {
        return h('div', { className: 'wa-root wa-page' },
          h('div', { className: 'wa-shell' },
            h('div', { className: 'wa-error-page', role: 'alert' },
              h('div', { className: 'wa-error-mark', 'aria-hidden': true }, '!'),
              h('p', null, loadError || t('loadError')),
              ActionButton({ variant: 'primary', onClick: () => { void load() } }, t('common.retry')))))
      }

      if (view !== 'chat') {
        return h(SettingsView, {
          t, state, activeId, view, onSelectView: selectSettingsView,
          sessions, workspaces, uiWorkspace,
          busy, runAction, applyAction, setState, notice, setNotice,
          memoryFilter, setMemoryFilter, memoryLibrary, setMemoryLibrary,
          onBack: backToChat, onReviewReminder: openReviewReminder, reminderPrefill,
          onOpenRemoteSession: openRemoteSession,
        })
      }
      return h('div', { className: 'wa-root wa-chat-root' },
        h(ChatView, {
          t, state, sessions, workspaces, uiSession, remote, activeId, setActiveId, draft, setDraft,
          applyAction, notice, setNotice,
          onOpenSettings: openSettings, onOpenPendingMemory: openPendingMemory,
        }))
    }

    function installStyles() {
      const style = document.createElement('style')
      style.setAttribute('data-plugin', '@local/dsh-work-assistant')
      style.textContent = CSS_TEXT
      document.head.appendChild(style)
      return () => style.remove()
    }

    function buildRemotePendingPayload(pending) {
      if (pending.kind === 'approval') {
        return {
          kind: 'approval',
          callId: typeof pending.callId === 'string' ? pending.callId : '',
          toolName: typeof pending.toolName === 'string' ? pending.toolName : '',
          reason: pendingApprovalReason(pending, 'zh-CN'),
        }
      }
      const questions = Array.isArray(pending.questions) ? pending.questions.map(question => ({
        id: typeof question.id === 'string' ? question.id : '',
        header: typeof question.header === 'string' ? question.header : '',
        question: typeof question.question === 'string' ? question.question : '',
        detail: typeof question.detail === 'string' ? question.detail : '',
        multiSelect: question.multiSelect === true,
        options: Array.isArray(question.options) ? question.options.map(option => ({
          label: typeof option?.label === 'string' ? option.label : '',
          description: typeof option?.description === 'string' ? option.description : '',
        })) : [],
      })) : []
      return {
        kind: pending.kind === 'plan-review' ? 'plan-review' : 'question',
        callId: typeof pending.callId === 'string' ? pending.callId : '',
        questions,
      }
    }

    /**
     * Background bridge for pending approvals/questions. DSH's native client
     * waterfall remains the owner of each pending card; this root-level effect
     * only publishes the pending to the Host so Feishu can ask, and applies an
     * answer returned over Feishu. It works while the Work Assistant panel is
     * closed, as long as the DSH Web UI is loaded.
     */
    function installRemotePendingBridge(ctx) {
      if (!ctx.uiSession || !ctx.uiSession.pendingInteractions) return () => {}
      let stopped = false
      const observed = new Map()
      const handled = new Set()
      const tick = async () => {
        if (stopped) return
        let payload
        try {
          payload = await fetchAssistantState()
        } catch {
          return
        }
        const state = payload && payload.state ? payload.state : {}
        const runtime = state.remoteRuntime || {}
        if (!runtime.enabled) return
        const ids = new Set([state.remote?.sessionId, ...(runtime.projectSessions || [])].filter(Boolean))
        for (const id of observed.keys()) if (!ids.has(id)) observed.delete(id)
        await Promise.all([...ids].map(async sessionId => {
          if (!observed.has(sessionId)) observed.set(sessionId, new Map())
          const seen = observed.get(sessionId)
          const source = ctx.uiSession && ctx.uiSession.pendingInteractions
          const snapshot = source && typeof source.getSnapshot === 'function' ? source.getSnapshot() : undefined
          const pending = snapshot && typeof snapshot.get === 'function' ? snapshot.get(sessionId) : undefined
          let descriptorKey = ''
          if (pending && pending.kind === 'approval') {
            const identity = typeof pending.key === 'string' && pending.key.length > 0
              ? pending.key : (pending.callId || pending.toolName || 'unknown')
            descriptorKey = `approval:${identity}`
          } else if (pending && (pending.kind === 'question' || pending.kind === 'plan-review')) {
            const identity = typeof pending.key === 'string' && pending.key.length > 0
              ? pending.key : (pending.callId || 'unknown')
            descriptorKey = `${pending.kind}:${identity}`
          }

          const hostPending = descriptorKey
            ? (Array.isArray(runtime.pending) ? runtime.pending.filter(row => row.sessionId === sessionId) : []).find(item => item.key === descriptorKey
              && (item.state === 'waiting' || item.state === 'answered'))
            : undefined
          const observation = seen.get(descriptorKey)
          const mustRegister = Boolean(pending && descriptorKey
            && (!observation || (observation.registered && !hostPending)))
          if (mustRegister) {
            try {
              const response = await performAssistantAction('remote-pending', {
                ...buildRemotePendingPayload(pending),
                sessionId,
                key: descriptorKey,
              })
              const code = response && response.outcome ? response.outcome.code : null
              seen.set(descriptorKey, { registered: Boolean(code), code: code || null })
            } catch {
              return
            }
          }

          for (const item of Array.isArray(runtime.pending) ? runtime.pending.filter(row => row.sessionId === sessionId) : []) {
            if (item.state !== 'answered' || !item.answer || !pending) continue
            if (item.key !== descriptorKey) continue
            const handledKey = `${item.id}:${item.answer}`
            if (handled.has(handledKey)) continue
            try {
              if (item.kind === 'approval' && (item.answer === 'allowed-once' || item.answer === 'rejected')) {
                await pending.answer(item.answer)
              } else if (item.kind === 'question' && Array.isArray(item.answers)) {
                await pending.answer({ answers: item.answers })
              } else {
                continue
              }
              handled.add(handledKey)
              await performAssistantAction('remote-pending-consumed', { id: item.id })
            } catch {
              // A newer pending or a locally answered interaction can invalidate this item.
            }
          }

          for (const item of Array.isArray(runtime.pending) ? runtime.pending.filter(row => row.sessionId === sessionId) : []) {
            if (item.state !== 'waiting' || item.key === descriptorKey) continue
            try {
              await performAssistantAction('remote-pending-dismiss', { id: item.id })
            } catch {}
          }
          if (!pending) seen.clear()
        }))
      }
      const timer = setInterval(() => { void tick() }, 2000)
      setTimeout(() => { void tick() }, 1200)
      return () => {
        stopped = true
        clearInterval(timer)
      }
    }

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
