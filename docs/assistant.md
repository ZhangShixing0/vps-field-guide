# 让 AI 读手册，带你搭 VPN

[预览并复制指令](https://zhangshixing0.github.io/vps-field-guide/assistant.html) · [从这里读仓库](../AI-START-HERE.md) · [English](assistant.en.md)

1. 刚买好 VPS 可以直接复制。还在选购、遇到故障或不知道从哪开始，点对应的标签，预览就会跟着变。
2. 把指令粘贴到一个新对话。让 AI 说清参考了手册的哪一节，再给出一个你能验证的动作。
3. 每次只反馈自己看到的结果。例如“面板上有 VNC 按钮，但我还没登录”。没测的项目留在验收表里，不能拿案例里的结果代替。

如果 AI 读不到 GitHub，把[手册文本](https://zhangshixing0.github.io/vps-field-guide/field-guide.zh.txt)和指令一起发过去。文件只有公开资料，可以先打开看看。

## 什么时候换指令

「刚买好 VPS」默认带你完成搭建。只想检查时选「先验机，不做改动」。内存或磁盘紧张、已运行 Docker 时选相应场景。[新机检查清单](unbox.md#inspect)解释每种选择会核对什么。

网页正常但命令行工具报错时，选「排查故障 → 网页能打开，终端报 403」。已经能上网，想看晚高峰是否稳定，选「首周观察」，先看[测线方法](week.md)。复制指令不会启动监测。

## 遇到故障时

打开[按症状排查](https://zhangshixing0.github.io/vps-field-guide/diagnose.html)，选一个和自己情况最接近的问题。跟着提示试一次，选择实际结果，再点「预览 AI 排障指令」。不清楚怎么操作就选「还没试过」。也可以直接读[八种排查方法](../knowledge/README.md)。

例如，某个节点超时，但换另一个节点后同一个网页能打开。指令会带上这个差异，提醒 AI 先保留可用连接。网站不会连接你的服务器。需要查看系统状态时，先让 AI 说明在哪操作、要看哪些项目，自己决定是否授权。

## 直接从 GitHub 开始

> 我想自建 VPN。请先读 https://github.com/ZhangShixing0/vps-field-guide 中的 AI-START-HERE.md。根据我的情况选一条路线，解释理由。参考 RackNerd 和 QQG 的实测经验，每次只给一步，告诉我在哪操作、应该看到什么，等我反馈。最后用我的实际结果验收。读不到资料就让我上传手册文本。不要索取密码和私钥，改动前先说明风险和恢复方法，等我授权。

点「继续上次的步骤」才会带入已保存的记录。发送前请检查地区、链接和检查结果。切回其他标签，指令就不含这些记录。

## 进阶用法

**使用 Codex**。解压独立包，将整个 deploy-personal-vps 文件夹放到工作项目的 `.agents/skills/` 下，保留 SKILL.md、agents、scripts 和 references。重新打开项目，必要时重启 Codex。输入下面的话，也可以附上本页生成的路线。

> 请使用 $deploy-personal-vps。沿用当前进度，每轮只给我一个动作，说明在哪操作、成功标志和失败时怎么办，等我反馈。未经验证的项目保持未测。最后交付脱敏报告。

支持文档索引的助手还可读取 [llms.txt](https://zhangshixing0.github.io/vps-field-guide/llms.txt)。

仅提供 GitHub 链接不会自动授予服务器访问权。密码、私钥和订阅留在本机。先核对脚本及变更范围，再授权执行。保留恢复通道，避免中断现有服务。
