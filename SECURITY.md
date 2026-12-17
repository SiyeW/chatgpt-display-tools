# 安全说明 / Security

本工具在已登录的客户端里加载本地样式和可选脚本。运行前请检查来源、安装目录和脚本。调试管道具有访问窗口内容的能力。只安装可信代码，不应让未知脚本替换 modules 中的文件。

- 安装器查找当前用户的 OpenAI.Codex 包，读取字体注册信息，创建当前用户目录和快捷方式。更新或卸载前会检查已有程序文件和快捷方式的归属，保留安装目录的个人配置。
- 启动器使用 Chromium 的本地调试管道，不启动网络调试端口。关闭全部界面模块后无需调试管道。
- 只有 usage-rings 使用页面 JavaScript。它读取当前额度组件的内部状态，在本地计算时间比例。脚本不另发网络请求，不读取会话文件或登录凭据，不记录对话。
- 若不希望运行页面脚本，请关闭 usage-rings。若不接受调试管道，请使用原版快捷方式。
- 报告问题时只提供版本、系统缩放、启用的开关和脱敏截图。请勿提交会话记录、访问令牌、整份客户端配置、字体或应用资源。

The local debugging pipe is privileged. Review the installer, scripts and styles before use. The optional meter reads internal UI state and may stop working after an update. No remote debugging listener, telemetry or additional quota API is required.
