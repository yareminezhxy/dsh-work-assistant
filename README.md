# DSH 工作助理

[English](README.en.md) · [使用指南](docs/usage.md) · [隐私](PRIVACY.md) · [贡献](CONTRIBUTING.md) · [更新日志](CHANGELOG.md)

为 DeepSeek Harness 增加长期记忆、飞书远程任务和多项目调度的社区插件。与 DeepSeek 官方无隶属关系。

**1.7.0-rc.3 · MIT · macOS 预览**。已在 DSH 0.4.0-rc.1 的隔离 Web 配置验收部分功能。真实飞书投递、Gitee 私库认证及模型回答质量仍需单独验收。其他平台尚未验证。

![多项目调度流程示意](assets/workflow.svg)

[各模块源码导航](src/README.md) · [前端源码](src/client/) · [宿主源码](src/host/) · [发布核对](docs/release-review.md)

## 可以做什么

- **记忆与工作空间**　把写作偏好放在通用记忆，将工程规范保存在空间或项目。支持标签、合并、归档和查看来源。
- **持续对话**　预览、编辑接续摘要，向上翻看旧段。自动接续和历史召回默认关闭。
- **远程开发**　在授权的飞书私聊里逐条发送「前端：检查构建」「后端：补充测试」。默认并发 1，最多 5 个，冲突目录排队。
- **可选同步**　通过个人 Gitee 私库手动同步允许的通用数据。项目记忆不在同步范围内。上传前请仔细检查预览。

## 从 GitHub 安装

在支持 Git 安装的 DSH 插件管理器中使用 [仓库地址](https://github.com/yareminezhxy/dsh-work-assistant)，选择经过验收的提交。请先阅读[固定版本、更新与回退说明](docs/install.md)。本地开发只需编辑 [src/client](src/client/) 和 [src/host](src/host/)，dist 内的浏览器入口由构建脚本生成。

## 从源码试用

安装 DeepSeek Harness 到 macOS 的 Applications 目录，准备 Node.js 26、npm、Git 和 Bash。下载并解压源码，在包含 package.json 的目录执行以下命令。无需 npm install。

```sh
npm run check
npm start
```

终端会输出独立临时目录。打开其中的 boot.log，将登录链接粘贴到本机浏览器。链接含访问凭据，不要转发或截图。进入侧栏「工作助理 → 记忆与设定」。试着在记忆库添加一条偏好并按标签查找。

试用服务只监听本机。它有独立的 HOME 和 DSH_HOME，不继承日常模型登录。对话需要在测试配置内另行配置模型。临时目录可能被系统清理，请勿存放重要数据。独立配置不能限制进程的全部文件访问权限。

- 按 Ctrl+C 停止。重新运行 npm start 默认新建环境；复用时运行 `npm start -- 上次输出的绝对目录`。
- 桌面长期安装、升级和移除见[安装说明](docs/install.md)。试用不会更改桌面插件。
- 首次启用外部服务前请阅读[数据流](PRIVACY.md)和[权限边界](SECURITY.md)。

## 开发

`npm test` 运行自动回归，`npm run qa:isolated` 在 macOS 启动隔离验收。详见[测试说明](qa/ISOLATED.md)及[评分规则](qa/README.md)。功能设计见[上下文与多项目设计](docs/v1.6-context-design.md)。设计文档包含尚未实现的规划。

许可证见 [MIT](LICENSE)。第三方宿主、模型服务及命令行工具按各自条款使用。
