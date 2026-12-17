# ChatGPT Display Tools

A Windows toolkit for ChatGPT Desktop with text rendering fixes, reading layout controls and quota indicators / 改善 Windows 版 ChatGPT Desktop 文字渲染、阅读排版和额度显示的工具集

非官方项目。七项功能可独立开关，包括滚轮平滑滚动控制。

## 我能用它做什么？

- **让小字更清楚。** 尝试恢复深色主题下的 ClearType 渲染，覆盖正文、输入框、表格、气泡和操作记录。实际效果与客户端版本、缩放和显示器有关。
- **单独调整正文。** 让聊天正文跟随正文字号，独立设定行宽、行高和段距。中英文分别选择标准体和粗体。字体需自行安装。
- **让滚轮立即停下。** 可以关闭 Chromium 平滑滚动。这个开关与客户端的减弱动态效果设置相互独立。
- **比较时间和额度。** 外圈表示剩余额度，内圈表示距离下次重置还剩多少时间。只有周额度时显示整圈。有两种额度时，上弧对应五小时，下弧对应一周。内圈是时间比例，不预测实际消耗。

## 使用

适配 Windows 的 OpenAI.Codex 桌面包，开发参照版本为 26.1212.4238.0。建议先阅读 [安装与恢复](docs/installation.md) 和 [安全说明](SECURITY.md)。

1. 解压发布包，在解压目录运行 `Install.cmd --check`。从源码使用时入口在 `src` 目录。
2. 双击 `Install.cmd`，安装器优先使用客户端自带的 Node.js。无需安装 npm 依赖。
3. 完全退出客户端，从桌面 **ChatGPT Display Tools** 启动。若想恢复，完全退出后用原版快捷方式启动。

需要本地助手协助时，可参考[部署提示词](docs/assistant-install.txt)。

## 自定义

编辑 `%LOCALAPPDATA%\Programs\ChatGPT Display Tools\config.json`，保存后完全退出再启动。默认的阅读参数如下。

| reading 中的字段 | 默认值 | 说明 |
| --- | --- | --- |
| columns | 60 | 行宽上限约为多少个全角汉字，24–120 |
| lineHeight | 1.43 | 行高相对字号的倍数，1–2.5 |
| paragraphGap | 0.714 | 连续段落额外间距，0–3 倍字号 |
| hanRegular / hanBold | 400 / 900 | 思源宋体 SC，可选 250、300、400、500、600、700、900 |
| latinRegular / latinBold | 400 / 700 | Anthropic Serif，可选 300、400、500、600、700、800、900 |

粗体必须重于标准体。所选字重需有对应的本地字体。没有这些字体时建议关闭 `serif-weights`。工具不安装字体，也不修改系统或客户端的字体偏好。

## Development

Use Windows and Node.js 18 or later. No third-party runtime dependencies.

| Command | Purpose |
| --- | --- |
| `npm test` | Exercise every feature combination, reading options and simulated quota changes |
| `npm run check` | Inspect the local desktop package and optional fonts without installing |
| `npm run build` | Build a source-only ZIP and SHA-256 checksum in dist |
| `node scripts/smoke.cjs` | Test installation against a temporary desktop with a synthetic app path |

The launcher uses a local debugging pipe. See [SECURITY.md](SECURITY.md) for the trust boundary. Client updates can change selectors or internal component data. Run [manual checks](docs/verification.md) before claiming compatibility with a new version.
