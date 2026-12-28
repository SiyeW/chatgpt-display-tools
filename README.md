# ChatGPT Display Tools

### [中文](#中文) | [English](#english)

---

<div lang="zh-CN">

## 中文

Windows 版 ChatGPT 的非官方显示工具。可单独调整对话正文的字号和排版，改善浅色和深色模式下的文字显示，在侧栏对照剩余额度和距重置的剩余时间。

### 安装与使用

解压整个 ZIP。打包版的启动脚本在解压目录下，GitHub 源码版的脚本在 `src` 目录下。启动前请从系统托盘完全退出 ChatGPT。

| 操作 | 双击运行 |
| --- | --- |
| 便携试用 | `Launch.cmd` 直接启动。使用期间请保留终端窗口。 |
| 安装或更新 | `Install.cmd` 创建或更新桌面快捷方式。以后双击 **ChatGPT Display Tools** 启动。 |
| 卸载 | `Uninstall.cmd` 确认后移除已安装的工具和快捷方式，保留个人配置。 |

便携版读取启动脚本旁的 `config.json`。首次安装会复制这份配置。如果安装目录中已有配置，更新和重装都会保留它。要临时停用，退出后用 ChatGPT 原来的快捷方式启动。

仅支持 Windows 的 `OpenAI.Codex` 桌面包。请在 Windows 的「应用执行别名」中保持 `chatgpt-desktop.exe` 开启。安装器优先使用客户端自带的 Node.js。启动器通过本地调试管道加载样式和可选的额度环脚本，请仅运行来源可信的副本。

### 功能与设置

安装后用记事本打开 `%LOCALAPPDATA%\Programs\ChatGPT Display Tools\config.json`。以下七项默认开启（`true`）。将要关闭的选项改为 `false`，保留各项名称。保存后从托盘退出 ChatGPT，再用原先选定的方式启动。

#### 文字渲染

* `cleartype` 随主题切换底色，尝试为回复标题、正文、表格、消息气泡、侧栏和操作记录恢复 ClearType。
* `composer` 单独控制输入框的文字渲染，同时处理光标与提示文字错位、输入后出现横向滚动条的问题。

灰度抗锯齿通过调整整个像素的亮度来平滑笔画边缘。ClearType 可以分别控制红、绿、蓝三个子像素，让竖画和斜线的位置更精细。观察下图「阅」字的左侧竖画，放大后可以看到右图的彩色边缘。

![同一段文字放大五倍，左图为灰度抗锯齿，右图为 ClearType](docs/images/cleartype-zh.png)

上图为 Windows 上的 Edge 测试页截图，字体和字号相同。实际观感受屏幕子像素排列、缩放比例和客户端版本影响。

#### 额度环

`usage-rings` 在原有额度环内增加时间环。外圈表示剩余额度占总额度的比例，内圈表示距重置的剩余时间占整个周期的比例。关闭后恢复原版额度环。

![左侧为每周额度，右侧上弧为五小时额度，下弧为每周额度。每组数字依次为剩余额度和剩余时间](docs/images/usage-zh.png)

左图示例中，本周额度还剩 86%，时间还剩 74%，即已用掉 14% 的额度，过了 26% 的时间。右图中，上弧对应五小时，下弧对应一周，各自按重置时间计算。缺少有效的重置时间时不显示内圈。

#### 字号、排版与滚动

* `message-size` 让聊天正文、列表和表格跟随客户端外观设置中的正文字号，界面字号仍可单独调整。
* `typography` 设置对话栏的最大宽度、回复行高和相邻段落的间距。窗口变窄时自动换行。
* `serif-weights` 为回复中的中文和英文分别设置常规和粗体字重。代码块保留原有字体。
* `disable-smooth-scrolling` 关闭鼠标滚轮的平滑滚动。要保留滚动动画，将此项设为 `false`。

在 `reading` 中调整下列参数。前三项由 `typography` 控制，后两组由 `serif-weights` 控制。

| 参数 | 默认值 | 含义与取值 |
| --- | --- | --- |
| `columns` | 60 | 行宽上限，以全角汉字宽度估算，24–120 |
| `lineHeight` | 1.43 | 行高为字号的 1–2.5 倍 |
| `paragraphGap` | 0.714 | 相邻段落额外留白为字号的 0–3 倍 |
| `hanRegular` / `hanBold` | 400 / 900 | 思源宋体 SC，支持 250、300、400、500、600、700、900 |
| `latinRegular` / `latinBold` | 400 / 700 | Anthropic Serif，支持 300、400、500、600、700、800、900 |

#### 推荐字体与默认配置

* 中文正文使用 [Adobe 思源宋体 SC](https://github.com/adobe-fonts/source-han-serif/tree/release/OTF/SimplifiedChinese)。选择带有笔画微调信息的静态 OTF，安装 `SourceHanSerifSC-Regular.otf` 和 `SourceHanSerifSC-Heavy.otf`。默认字重为 400 和 900。
* 英文正文使用 Anthropic Serif。可参考 [第三方字体仓库](https://github.com/matthieuhuguet/anthropic-fonts) 的 `ttf` 目录，文件为 `AnthropicSerif-Regular.ttf` 和 `AnthropicSerif-Bold.ttf`，默认字重为 400 和 700。该仓库标注仅供个人使用。

安装包不含字体。粗体字重须大于常规字重。启用 `serif-weights` 后，回复标题和正文优先使用已安装的推荐字体，标题使用粗体，正文链接沿用正文字体。已发送的提示词跟随界面字体。菜单、控件和代码仍跟随客户端设置。要让回复也跟随客户端字体，请关闭 `serif-weights`。

推荐搭配深色主题，界面字号 15、正文字号 16、代码字号 16，使用不透明窗口并开启「减弱动态效果」。这些选项在 ChatGPT 中设置，工具不会修改它们。

<details>
<summary>完整推荐配置（与默认 config.json 一致）</summary>

```json
{
  "cleartype": true,
  "composer": true,
  "message-size": true,
  "typography": true,
  "serif-weights": true,
  "usage-rings": true,
  "disable-smooth-scrolling": true,
  "reading": {
    "columns": 60,
    "lineHeight": 1.43,
    "paragraphGap": 0.714,
    "hanRegular": 400,
    "hanBold": 900,
    "latinRegular": 400,
    "latinBold": 700
  }
}
```

</details>

<details>
<summary>只调整阅读排版的配置示例，每行约 52 个汉字，行高 1.6 倍，段间距 0.8 倍</summary>

```json
{
  "cleartype": false,
  "composer": false,
  "message-size": false,
  "typography": true,
  "serif-weights": false,
  "usage-rings": false,
  "disable-smooth-scrolling": false,
  "reading": {
    "columns": 52,
    "lineHeight": 1.6,
    "paragraphGap": 0.8
  }
}
```

</details>

本项目采用 [MIT 许可证](LICENSE)，第三方字体按各自的许可使用。

[安装与卸载](docs/installation.md) · [安全说明](SECURITY.md)

</div>

<div lang="en-US">

## English

ChatGPT Display Tools is an unofficial utility for ChatGPT on Windows. Adjust message size and layout independently of the interface, improve text rendering in light and dark modes, and compare remaining quota with time until reset in the sidebar.

### Installation and use

Extract the entire ZIP. The scripts are at the top level of the Windows package or in `src` in a GitHub source download. Quit ChatGPT from the system tray before launching it.

| Action | Script |
| --- | --- |
| Try without installing | Double-click `Launch.cmd` and keep the terminal open while using ChatGPT. |
| Install or update | Run `Install.cmd`, then use the **ChatGPT Display Tools** desktop shortcut. |
| Uninstall | Run `Uninstall.cmd` and confirm to remove the installed tool and shortcut. Your settings are kept. |

Portable mode reads `config.json` next to the scripts. A fresh installation copies that file. Updates and reinstalls preserve any existing settings in the installation folder. To disable all enhancements temporarily, quit ChatGPT and use its original shortcut.

Only the `OpenAI.Codex` desktop package for Windows is supported. Keep `chatgpt-desktop.exe` enabled under **App execution aliases** in Windows Settings. The installer uses the bundled Node.js runtime when available. The launcher loads styles and an optional usage ring script through a local debugging pipe. Only run copies from sources you trust.

### Features and settings

After installation, open `%LOCALAPPDATA%\Programs\ChatGPT Display Tools\config.json` in Notepad. All seven switches default to `true`. To disable a feature, change its value to `false` and keep the key. Save the file, quit ChatGPT from the system tray and relaunch it in the same mode.

#### Text rendering

* `cleartype` follows the current theme and attempts to restore ClearType for headings, paragraphs, tables, message bubbles, the sidebar and activity details.
* `composer` controls text rendering in the input box separately. It also aligns the caret with the placeholder and prevents a horizontal scrollbar from appearing as you type.

Grayscale antialiasing smooths edges by adjusting the brightness of each pixel as a whole. ClearType controls the red, green and blue subpixels independently to position vertical and diagonal strokes more precisely. Look at the left edge of the first character on the right to see the colored subpixels under magnification.

![The same text at 5× magnification with grayscale antialiasing on the left and ClearType on the right](docs/images/cleartype-en.png)

Both samples were captured in Edge on Windows using the same font and size. Results depend on the display’s subpixel layout, scaling and app version.

#### Usage ring

`usage-rings` adds an inner ring to the existing quota indicator. The outer arc shows the percentage of quota remaining. The inner arc shows the percentage of time left until reset. Turn this off to restore the original indicator.

![Weekly limit on the left. On the right the upper arc covers five hours and the lower arc covers one week. Each pair lists quota left first and time left second.](docs/images/usage-en.png)

In the example on the left, 86% of the weekly quota and 74% of the week remain. That means 14% of the quota has been used in 26% of the week. On the right, the upper arc tracks the five-hour limit and the lower arc tracks the weekly limit. Each uses its own reset time. The inner ring stays hidden if reset times are unavailable or invalid.

#### Text size, layout and scrolling

* `message-size` applies the body text size from Appearance to messages, lists and tables. The interface keeps its own size setting.
* `typography` sets the maximum conversation width, line height and spacing between paragraphs in replies. Text wraps to fit narrower windows.
* `serif-weights` sets regular and bold weights separately for Chinese and English in replies. Code blocks keep their original font.
* `disable-smooth-scrolling` turns off smooth scrolling for the mouse wheel. Set it to `false` to keep scrolling animations.

Edit these values under `reading`. The first three apply when `typography` is on. The two weight pairs apply when `serif-weights` is on.

| Setting | Default | Meaning and range |
| --- | --- | --- |
| `columns` | 60 | Maximum line width in approximate full-width characters, 24–120 |
| `lineHeight` | 1.43 | Line height, 1–2.5 times the font size |
| `paragraphGap` | 0.714 | Extra space between paragraphs, 0–3 times the font size |
| `hanRegular` / `hanBold` | 400 / 900 | Source Han Serif SC, 250, 300, 400, 500, 600, 700 or 900 |
| `latinRegular` / `latinBold` | 400 / 700 | Anthropic Serif, 300, 400, 500, 600, 700, 800 or 900 |

#### Recommended fonts and default settings

* For Chinese, use the hinted static OTF files from [Adobe Source Han Serif SC](https://github.com/adobe-fonts/source-han-serif/tree/release/OTF/SimplifiedChinese). Install `SourceHanSerifSC-Regular.otf` and `SourceHanSerifSC-Heavy.otf` for weights 400 and 900.
* For English, use Anthropic Serif Regular (400) and Bold (700). The `ttf` directory of this [third-party font repository](https://github.com/matthieuhuguet/anthropic-fonts) lists `AnthropicSerif-Regular.ttf` and `AnthropicSerif-Bold.ttf`. The repository specifies personal use only.

Fonts are not bundled. Bold must be heavier than regular. With `serif-weights` on, replies prefer the recommended fonts when installed. Headings use the bold weights. Links in replies follow the body font. Sent messages use the interface font. Menus, controls and code keep the app’s fonts. Turn off `serif-weights` to use the app’s fonts for replies as well.

For a matching setup, select the dark theme, set the interface size to 15, body text to 16 and code to 16, use opaque windows and enable Reduce Motion. These are separate ChatGPT settings. The tool leaves them unchanged.

<details>
<summary>Recommended configuration (identical to the default config.json)</summary>

```json
{
  "cleartype": true,
  "composer": true,
  "message-size": true,
  "typography": true,
  "serif-weights": true,
  "usage-rings": true,
  "disable-smooth-scrolling": true,
  "reading": {
    "columns": 60,
    "lineHeight": 1.43,
    "paragraphGap": 0.714,
    "hanRegular": 400,
    "hanBold": 900,
    "latinRegular": 400,
    "latinBold": 700
  }
}
```

</details>

<details>
<summary>Layout only, with a 52-character width, 1.6 line height and 0.8 em paragraph spacing</summary>

```json
{
  "cleartype": false,
  "composer": false,
  "message-size": false,
  "typography": true,
  "serif-weights": false,
  "usage-rings": false,
  "disable-smooth-scrolling": false,
  "reading": {
    "columns": 52,
    "lineHeight": 1.6,
    "paragraphGap": 0.8
  }
}
```

</details>

This project uses the [MIT License](LICENSE). Third-party fonts have their own licenses.

[Installation and removal (Chinese)](docs/installation.md) · [Security](SECURITY.md)

</div>
