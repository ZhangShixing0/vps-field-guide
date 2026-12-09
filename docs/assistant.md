# 让 AI 一步步带你搭建

[打开 AI 部署](https://zhangshixing0.github.io/vps-field-guide/assistant.html)

1. 选择选购、新机或排障。不确定就点「直接复制，让 AI 从头问我」。
2. 选择聊天助手或本地工具，按需选择设备，查看准备发送的消息。
3. 点击复制，打开自己的 AI 对话，粘贴并发送。每完成一步再反馈结果。本站不会代发。

已有进度可点「继续上次的任务」，发送前核对检查记录和公开链接。换设备在「我的进度」里导出。新请求不会自动带入旧档案。

## 两种用法

**只用聊天助手**。复制路线给能读取链接的助手。若读不到 GitHub，下载 Skill 并提供其中的 SKILL.md 和对应章节。让助手每次解释当前命令在哪里执行、预期结果和失败时如何退回。

**使用 Codex**。解压独立包，将整个 deploy-personal-vps 文件夹放到工作项目的 `.agents/skills/` 下，保留 SKILL.md、agents、scripts 和 references。重新打开项目，必要时重启 Codex。输入下面的话，也可以附上本页生成的路线。

> 请使用 $deploy-personal-vps。沿用当前进度，每轮只给我一个动作，说明在哪操作、成功标志和失败时怎么办，等我反馈。未经验证的项目保持未测。最后交付脱敏报告。

支持文档索引的助手还可读取 [llms.txt](https://zhangshixing0.github.io/vps-field-guide/llms.txt)。

仅提供 GitHub 链接不会自动授予服务器访问权。密码、私钥和订阅留在本机。先核对脚本及变更范围，再授权执行。保留恢复通道，避免中断现有服务。
