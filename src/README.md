# 源码导航

从根目录的 [index.js](../index.js) 进入 Host 注册逻辑。浏览器端从 [入口模板](client/entry.js) 开始。以下路径均相对于 src。

| 用户功能 | 界面源码 | 宿主逻辑 |
|---|---|---|
| 页面与设置 | [app](client/app/) · [settings](client/settings/) | [core](host/core/) 存储、HTTP、服务与模型工具 |
| 聊天、文件和审批 | [chat](client/chat/) | [remote](host/remote/) 文件预览和附件 |
| 主会话接续与召回 | [remote](client/remote/) · [chat](client/chat/) | [context](host/context/) 摘要、召回、分段和输入估算 |
| 工作空间 | [workspace](client/workspace/) | [workspace](host/workspace/) 规则、项目发现和作用域 |
| 记忆与经验 | [memory](client/memory/) | [memory](host/memory/) 自动记录、整理和经验提炼 |
| 飞书接入 | [remote](client/remote/) | [remote](host/remote/) 网关、身份绑定和消息处理 |
| 任务中心 | [tasks](client/tasks/) | [tasks](host/tasks/) 调度、历史与命令解析 |
| Gitee 同步 | [sync](client/sync/) | [sync](host/sync/) 认证、Git 传输和变更检查 |
| 成长和提醒 | [growth](client/growth/) · [reminders](client/reminders/) | [core/service.js](host/core/service.js) |
| 共享界面 | [shared](client/shared/) · [styles](client/styles/) · [i18n](client/i18n/) | [插件语言元数据](../locale/) |

## 修改流程

宿主使用 ES 模块，直接修改对应文件。浏览器端各文件是同一个 DSH factory 的源码片段，共享作用域。新增文件需登记到 [order.json](client/order.json)，不要在片段中添加顶层 import 或重复声明。修改后运行 npm run build 并提交生成的dist/client.js。入口模板负责宿主注册，根目录产物可直接加载，无需用户安装构建工具。

例如修改自动召回的阈值，检查 [recall.js](host/context/recall.js)、[相关测试](../tests/recall.test.mjs) 和 [远程设置](client/remote/settings.js)。修改会涉及隐私说明时，同步更新 [数据边界](../PRIVACY.md)。
