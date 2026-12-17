# ChatGPT Display Tools

### [中文](#中文) | [日本語](#日本語) | [English](#english)

---

<div lang="zh-CN">

## 中文

一款用于 Windows 版 ChatGPT 的非官方工具，可自定义对话排版，在侧栏查看剩余额度和距下次重置的剩余时间。

### 主要功能

* 改善深色模式下正文、表格、输入框和侧栏的 ClearType 文字渲染
* 分别设置界面和对话正文的字号，调整行宽、行高和段间距
* 为中文和英文分别指定常规体和粗体的字重
* 关闭鼠标滚轮的平滑滚动
* 在额度环内显示距下次重置的剩余时间比例

### 安装与使用

1. 在仓库首页选择 **Code → Download ZIP**，解压后双击 `src\Install.cmd`。使用打包版时，直接双击解压目录下的 `Install.cmd`。
2. 从系统托盘完全退出 ChatGPT，双击桌面的 **ChatGPT Display Tools**。要停用增强功能，完全退出后用原来的 ChatGPT 快捷方式启动。
3. 编辑 `%LOCALAPPDATA%\Programs\ChatGPT Display Tools\config.json`，按需开关各项功能。保存后完全退出，再用新快捷方式启动。

仅支持 Windows 的 `OpenAI.Codex` 桌面包。安装器优先使用客户端自带的 Node.js。字体需自行安装。启动器通过本地调试管道加载样式和额度环脚本，请仅运行来源可信的副本。

### 额度环

外圈表示剩余额度占总额度的比例，内圈表示剩余时间占整个周期的比例。只有周额度时显示整圈。同时有五小时和周额度时，上弧对应五小时，下弧对应一周。

[安装与设置](docs/installation.md) · [安全说明](SECURITY.md)

</div>

<div lang="ja-JP">

## 日本語

Windows 版 ChatGPT の会話画面をカスタマイズできる非公式ツールです。サイドバーで利用枠の残りとリセットまでの時間を比較できます。

### 主な機能

* ダークモードで本文、表、入力欄、サイドバーの ClearType による文字表示を改善
* 画面の操作部分と会話本文の文字サイズを個別に設定し、本文の行幅、行の高さ、段落間隔を調整
* 中国語と英語でそれぞれ標準と太字のウェイトを指定
* マウスホイールのスムーズスクロールを無効化
* 利用枠のリングの内側に、次のリセットまでの残り時間を割合で表示

### インストールと使い方

1. リポジトリのトップページで **Code → Download ZIP** を選び、展開して `src\Install.cmd` をダブルクリックします。配布パッケージを使う場合は、展開先の直下にある `Install.cmd` を実行します。
2. システムトレイから ChatGPT を完全に終了し、デスクトップの **ChatGPT Display Tools** をダブルクリックします。元の表示に戻すには、完全に終了してから通常の ChatGPT のショートカットで起動します。
3. `%LOCALAPPDATA%\Programs\ChatGPT Display Tools\config.json` で各機能のオンとオフを切り替えます。保存後、ChatGPT を完全に終了し、新しいショートカットで起動し直してください。

Windows の `OpenAI.Codex` デスクトップパッケージにのみ対応しています。インストーラーはアプリに付属する Node.js を優先して使います。フォントは別途インストールしてください。起動時にローカルのデバッグ用パイプを通じてスタイルと利用枠のスクリプトを読み込むため、信頼できる配布元のものだけを実行してください。

### 利用枠のリング

外側の円弧は利用枠の残り、内側の円弧はリセットまでの残り時間を、それぞれの全体に対する割合で示します。週間の利用枠だけの場合は円全体を使います。両方の利用枠がある場合は、上側が 5 時間、下側が 1 週間の利用枠です。

[インストールと設定（中国語）](docs/installation.md) · [セキュリティ（中国語・英語）](SECURITY.md)

</div>

<div lang="en-US">

## English

ChatGPT Display Tools is an unofficial utility for ChatGPT on Windows. Customize the layout of your conversations and see how much time and quota you have left in the sidebar.

### Features

* Improve ClearType rendering in messages, tables, the input box and the sidebar in dark mode
* Set separate font sizes for the interface and messages, and adjust line width, line height and paragraph spacing
* Choose regular and bold font weights separately for Chinese and English
* Disable smooth scrolling for the mouse wheel
* Show the fraction of time left until the next reset inside the usage ring

### Installation and use

1. Select **Code → Download ZIP** on the repository home page, extract the archive and double-click `src\Install.cmd`. If you have the packaged build, run `Install.cmd` at the top level of the extracted folder.
2. Quit ChatGPT from the system tray and double-click **ChatGPT Display Tools** on your desktop. To turn off all enhancements, quit ChatGPT and use the original shortcut.
3. Edit `%LOCALAPPDATA%\Programs\ChatGPT Display Tools\config.json` to turn individual features on or off. Save the file, quit ChatGPT and relaunch it with the new shortcut.

Only the `OpenAI.Codex` desktop package for Windows is supported. The installer uses the bundled Node.js runtime when available. Install fonts separately. The launcher loads styles and the usage ring script through a local debugging pipe. Only run copies from sources you trust.

### Usage ring

The outer arc shows the percentage of your quota remaining. The inner arc shows the percentage of time left in the same period. A weekly limit alone uses the full circle. If you have both limits, the upper arc represents five hours and the lower arc represents one week.

[Installation and settings (Chinese)](docs/installation.md) · [Security](SECURITY.md)

</div>
