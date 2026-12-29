# 参与开发

使用 Node.js 26 和 Git，无需安装 npm 依赖。先运行 npm run check 和 npm test。提交小范围 PR，说明复现、改动、验证与剩余限制。新增行为请补 tests 下的回归测试。界面变更请覆盖中英文、窄窗口和失败提示。

index.js 注册宿主入口，[模块导航](src/README.md) 列出 src/client 和 src/host 各功能位置。修改界面后运行 npm run build，勿直接编辑dist/client.js。qa 是独立验收工具，不随运行包分发。验收规则见 [qa](qa/README.md)。不要提交个人配置、真实任务、登录信息或未经授权的代码。安全问题请按 [安全说明](SECURITY.md) 处理。
