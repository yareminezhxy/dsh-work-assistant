# 参与开发

使用 Node.js 26 和 Git，无需安装 npm 依赖。先运行 npm run check 和 npm test。提交小范围 PR，说明复现、改动、验证与剩余限制。新增行为请补 tests 下的回归测试。界面变更请覆盖中英文、窄窗口和失败提示。

index.js 注册宿主入口，[模块导航](src/README.md) 列出 src/client 和 src/host 各功能位置。修改界面后运行 npm run build，勿直接编辑dist/client.js。qa 是独立验收工具，不随运行包分发。验收规则见 [qa](qa/README.md)。不要提交个人配置、真实任务、登录信息或未经授权的代码。安全问题请按 [安全说明](SECURITY.md) 处理。

## 分支与隐私检查

从最新 main 创建 dev，日常开发提交到 dev。先在 GitHub 设置中开启邮箱隐私，将本仓库 git config --local user.email 设为 GitHub 显示的 noreply 地址。没有其他钩子时运行 `git config --local core.hooksPath .githooks`，已有钩子时将 `node scripts/privacy.mjs --staged` 加入原有 pre-commit。

提交前检查暂存内容和作者身份。npm run check 会检查工作树中已跟踪的文件。可用 `node scripts/privacy.mjs --history` 单独复核本地所有引用可达的历史。规则仅识别常见凭据、邮箱、路径和内网地址等，项目代号、客户名称及业务数据仍需人工复核。

从 dev 向 main 提交 PR，附自动回归、包内容检查和适用的隔离验收结果。检查通过且完成评审后再合并。仅从已验证的 main 提交发布，记录安装引用及回退版本。升级后按 qa/README.md 单独记录实机验收。
