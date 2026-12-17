# ChatGPT Display Tools · Windows 安装说明

非官方的本地界面增强工具。已在 OpenAI.Codex 26.1212.4238.0 的界面结构上开发，安装测试使用客户端自带的 Node.js 24.24.0。客户端更新后部分样式或额度显示可能失效。ChatGPT Classic、网页版、macOS 和手机不在适配范围内。

## 安装

1. 将整个 ZIP 解压到普通文件夹，先检查来源和脚本。不要直接在压缩包内运行。无需关掉正在协助安装的 GPT。
2. 确认已安装 Windows 桌面客户端，包名为 OpenAI.Codex，包含 app\ChatGPT.exe。还需要 Windows PowerShell、Windows Script Host 的 VBScript 支持和 Node.js 18 以上。优先使用客户端自带的 Node.js，通常无需单独安装。仅在客户端未提供且系统也缺少 Node.js 时可从 https://nodejs.org/ 下载安装 LTS，然后重新打开安装器。无需 npm install。
3. 从 GitHub 下载源码时，双击 `src\Install.cmd`。使用打包版时，双击解压目录下的 `Install.cmd`。安装过程只为当前用户写入应用目录和桌面快捷方式，不要求管理员权限，不会自动下载或启动客户端。若设备限制脚本运行，请遵守设备管理要求。
4. 先保存工作，再从系统托盘完全退出 ChatGPT，双击桌面上的 ChatGPT Display Tools。仅关闭窗口可能仍在后台运行。以后使用这个快捷方式。若系统不支持 VBScript，可在安装目录打开终端用安装目录 Launch.vbs 中 node 行指向的解释器运行 launcher.cjs，使用期间保留终端。

可在 `Install.cmd` 所在目录运行 `.\Install.cmd --check`，仅检查环境和配置。安装器找不到客户端时不要强行安装。安装目录为 %LOCALAPPDATA%\Programs\ChatGPT Display Tools。启动时会重新定位商店包，客户端升级可能导致快捷方式图标失效。

## 字体和显示

不附带字体文件。若有合法安装的 Source Han Serif SC Regular / Heavy 和 Anthropic Serif Regular / Bold，助手正文分别使用中文 400 / 900 和英文 400 / 700。缺少的字形会尝试回退。如不想改变字体，请关闭 serif-weights。字体检查按注册表文件名估计，不代表浏览器一定成功加载。

思源宋体可从 Adobe 官方发布页 https://github.com/adobe-fonts/source-han-serif/releases 获取。优先选简体中文 SC 静态 OTF。Anthropic Serif 可选。工具不修改客户端主题、全局字体列表、系统 ClearType、减弱动态效果或账户设置。建议先用深色主题。深色背景按 #111 适配，其他配色可能出现色块。实际清晰度依赖系统、显示器、缩放和客户端版本。

## 设置

在安装目录中编辑 `config.json`，保存后从托盘完全退出客户端，再用 ChatGPT Display Tools 启动。各项开关、阅读参数和完整示例见 [功能与设置](../README.md#功能与设置)。

## 运行原理和隐私

启动器通过本地调试管道向主窗口加载 CSS，开启额度圈时还会加载本地 JavaScript，读取当前额度组件的数值和重置时间。调试管道允许脚本在已登录窗口内运行，请只运行已检查且来源可信的版本。工具不开放调试端口，不单独请求额度服务，不保存对话或登录信息。客户端自身仍需正常联网。保持辅助 Node.js 进程运行。

## 恢复、卸载与更新

完全退出后用原版快捷方式启动即可停用。若同名快捷方式或目录已存在，安装器会停止，不会覆盖。更新前请完全退出，备份旧目录和旧快捷方式，将两者改名后再安装，按需迁移开关。安装中断时先核实目录归属，再处理未完成的文件。卸载时只移除本工具的桌面快捷方式和上述安装目录，不要删除 ChatGPT 数据或共享的 Node.js 环境。
