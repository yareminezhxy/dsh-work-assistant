# DSH Work Assistant

[中文](README.md) · [MIT](LICENSE)

An independent community plugin for DeepSeek Harness. Keep project memories separate, continue long conversations, and dispatch tasks to multiple workspaces via Feishu. Optional Gitee sync uses a private repository.

[Source guide](src/README.md) · [Client](src/client/) · [Host](src/host/)

## Try the release candidate

On macOS, install DeepSeek Harness in Applications, Node.js 26, npm, Git and Bash. From the source root run `npm run check` and then `npm start`. Open the private local sign-in URL from boot.log in the printed directory. Stop with Ctrl+C. No npm dependencies are required.

The preview uses a temporary DSH profile. Set up a model separately to chat. The local server can access files under your OS account. Use synthetic data. Model requests may contain selected memories and history. Feishu and Gitee are optional. Git history retains earlier snapshots.

Tested with the bundled DSH 0.4.0-rc.1 web runtime and simulated services. Live integrations and other platforms remain unverified. Run `npm test` for regression tests. See [contributing](CONTRIBUTING.md) and [security](SECURITY.md).
