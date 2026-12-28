# ChatGPT Display Tools · Windows 安装说明

非官方的本地界面增强工具。已在 OpenAI.Codex 26.1212.4238.0 的界面结构上开发，安装测试使用客户端自带的 Node.js 24.24.0。客户端更新后部分样式或额度显示可能失效。ChatGPT Classic、网页版、macOS 和手机不在适配范围内。

## 便携使用

解压后，在打包版根目录或源码版的 `src` 中双击 `Launch.cmd`，使用期间保留终端。它读取同目录的 `config.json`，不创建安装目录或快捷方式。退出后删除解压目录即可移除便携版。便携版和安装版共用 ChatGPT 客户端，切换前请从托盘完全退出。

## 安装

1. 将整个 ZIP 解压到普通文件夹，先检查来源和脚本。不要直接在压缩包内运行。无需关掉正在协助安装的 GPT。
2. 确认已安装 Windows 桌面客户端，包名为 OpenAI.Codex，包含 app\ChatGPT.exe。还需要 Windows PowerShell、Windows Script Host 的 VBScript 支持和 Node.js 18 以上。优先使用客户端自带的 Node.js，通常无需单独安装。仅在客户端未提供且系统也缺少 Node.js 时可从 https://nodejs.org/ 下载安装 LTS，然后重新打开安装器。无需 npm install。
3. 从 GitHub 下载源码时，双击 `src\Install.cmd`。使用打包版时，双击解压目录下的 `Install.cmd`。安装过程只为当前用户写入应用目录和桌面快捷方式，不要求管理员权限，不会自动下载或启动客户端。若设备限制脚本运行，请遵守设备管理要求。
4. 先保存工作，再从系统托盘完全退出 ChatGPT，双击桌面上的 ChatGPT Display Tools。仅关闭窗口可能仍在后台运行。以后使用这个快捷方式。若系统不支持 VBScript，可在安装目录打开终端用安装目录 Launch.vbs 中 node 行指向的解释器运行 launcher.cjs，使用期间保留终端。

可在 `Install.cmd` 所在目录运行 `.\Install.cmd --check`，仅检查环境和配置。安装器找不到客户端时不要强行安装。安装目录为 %LOCALAPPDATA%\Programs\ChatGPT Display Tools。启动时会重新定位商店包，客户端升级可能导致快捷方式图标失效。

启动器通过 Windows 注册的 `chatgpt-desktop.exe` 启动 ChatGPT，以保留 Skydive 所需的程序包标识。如果启动失败，请在 Windows 设置中搜索「应用执行别名」，确认 ChatGPT 的 `chatgpt-desktop.exe` 已开启。

## 字体和显示

不附带字体文件。若有合法安装的 Source Han Serif SC Regular / Heavy 和 Anthropic Serif Regular / Bold，助手正文分别使用中文 400 / 900 和英文 400 / 700。缺少的字形会尝试回退。如不想改变字体，请关闭 serif-weights。字体检查按注册表文件名估计，不代表浏览器一定成功加载。

思源宋体可从 Adobe 官方发布页 https://github.com/adobe-fonts/source-han-serif/releases 获取。优先选简体中文 SC 静态 OTF。Anthropic Serif 可选。工具不修改客户端主题、全局字体列表、系统 ClearType、减弱动态效果或账户设置。底色跟随客户端主题。使用半透明窗口时，部分文字可能仍以灰度显示。实际清晰度依赖系统、显示器、缩放和客户端版本。

## 设置

在安装目录中编辑 `config.json`，保存后从托盘完全退出客户端，再用 ChatGPT Display Tools 启动。各项开关、阅读参数和完整示例见 [功能与设置](../README.md#功能与设置)。

## 运行原理和隐私

启动器通过本地调试管道向主窗口加载 CSS，开启额度圈时还会加载本地 JavaScript，读取当前额度组件的数值和重置时间。调试管道允许脚本在已登录窗口内运行，请只运行已检查且来源可信的版本。工具不开放调试端口，不单独请求额度服务，不保存对话或登录信息。客户端自身仍需正常联网。保持辅助 Node.js 进程运行。

## 恢复、卸载与更新

完全退出后用原版快捷方式启动即可停用。

更新时解压新版到新文件夹，运行 `Install.cmd`。安装器保留安装目录已有的 `config.json`，更新启动器、样式和快捷方式。旧版文件有改动或快捷方式指向别处时，先备份个人文件并检查路径。更新过程中出现错误时，安装器会尝试恢复原文件。如果提示恢复失败，请保留提示中的备份路径。

双击解压目录中的 `Uninstall.cmd`，输入 Y 确认，或输入 N 取消。卸载只针对安装版。保留的 `config.json` 会在下次安装时继续使用。如要恢复默认值，卸载后手动移走安装目录中的 `config.json`。如果已删除安装包，重新解压同一版本即可使用卸载脚本。
