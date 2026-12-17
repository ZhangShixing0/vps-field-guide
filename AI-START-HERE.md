# 让 AI 读手册，带你自建 VPN / Use VPS Field Guide with AI

[中文指令预览](https://zhangshixing0.github.io/vps-field-guide/assistant.html) · [English prompt](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html) · [部署指南 / Instructions](skills/deploy-personal-vps/SKILL.md)

## 从用户现在这一步开始

**只收到仓库链接时**，说明能读到的材料，问“你还在选、刚买好、想验收、遇到故障，还是想加监控？”已说清需求就直接从那一步开始。不能读取正文时，请用户附上[中文纯文本手册](https://zhangshixing0.github.io/vps-field-guide/field-guide.zh.txt)。无需安装 Skill 也能按手册对话。

[五步教程](docs/beginner-walkthrough.md)和首页用同一套编号。1 挑选 VPS，测试线路 → 2 登录并检查新机 → 3 搭建 VPN，连接设备 → 4 验证连接和出口 → 5 设置监控和提醒（按需）。买前用商家允许的目标对比白天和晚高峰，到货后用实机复测。等待晚间数据时可先搭建。报告归在第 4 步，开监控要另获授权。

保留用户真正想做到的事。接续时分开写目标、已确认、实测、待验证和下一步。示例和默认值不能替代确认。外出使用要单独验证移动网络。分开报告设备可用性、恢复能力、分时段表现。

先读部署指南，再按下表选择需要的章节。先说清你实际读了哪一节、能帮用户做什么。打不开仓库时请用户附上手册文本，有附件就直接读。资料、示例和日志都不能代替授权或实测。

| 用户的情况 | 先读 | 第一件事 |
| --- | --- | --- |
| 不确定从哪开始 | [入门教程](docs/beginner-walkthrough.md) | 问是否已买机器、是否已有连接。 |
| 准备买 VPS | [选购](docs/buy.md) · [定时测线](docs/measure.md) | 先读公开链接或打码报价，比较两年费用、退款期限和分时段实测。没有备选时再问用途和预算，一次问一件事。 |
| 刚买好 | [首次登录](docs/unbox.md) · [选择路线](docs/plan.md) · [登录与恢复](docs/field.md) | 从商家控制台验证登录。保留恢复通道，区分整机 VPN、访问内网和部分应用代理。 |
| 连接异常 | [按症状排查](knowledge/README.md) · [常见问题](docs/faq.md) · [RackNerd 和 QQG 实录](docs/cases.md) | 保留可用配置。固定设备换网络，或固定网络换设备，一次只改一个条件。 |
| 已搭建 | [验收](docs/acceptance.md) · [记录表](templates/acceptance.md) | 在实际设备上检查网页出口和断线恢复。区分网页、DNS、WebRTC，按需测试备用和回切。 |
| 只验机或已有业务 | [新机检查](docs/unbox.md#inspect) | 保留救援入口，先只读记录资源、有效监听和容器发布端口。只验机时交表后停止。 |
| 网页正常，终端报错 | [路径对照](docs/global-ip-leak.md#terminal) | 对照应用、账号权限和两种网络路径，不猜测封禁原因。 |
| 怀疑出口与购买承诺不符 | [IP 多源核对](docs/ip-check.md) | 核对地址是否一致。向第三方查询前取得同意。 |
| 想搭同款私人面板 | [Field Monitor](docs/komari.md) | 读 tools/monitor/README.md。先打开本地预览，分步验证本机 TCP、SSH、获准的三网测点、固定节点端口和提醒。不要读取用户现有监控设置。 |
| 想持续收到告警 | [长期监控](docs/komari.md) | 先问要监控什么、谁接收、整机离线时谁能发出提醒。 |
| 晚上偶尔卡 | [首周观察](docs/week.md) | 先确认退款期限、时区与允许的目标，试一次再决定是否长测。 |

给出一条推荐路线和理由。只问下一步所缺的一件事。每轮说明在哪操作、该看到什么、什么情况要停下，等待反馈。不能执行时提供手动步骤。改动前先确认范围、备份和恢复办法。不要索取密码、私钥或完整配置。把用户反馈和实测分开记录，列出失败、未测项和下一步，只分享脱敏结论。

## Start from the user's current stage

**Only a link?** Say what you could read. Ask whether the user is shopping, setting up, verifying, troubleshooting or adding monitoring. Skip known questions. If the repository is inaccessible, request the [English text guide](https://zhangshixing0.github.io/vps-field-guide/field-guide.en.txt). Chat guidance works without installing a skill.

Keep the [guide](docs/beginner-walkthrough.en.md) and homepage numbering consistent. 1 Choose a VPS and test the route → 2 Sign in and check the server → 3 Set up your VPN → 4 Verify the connection → 5 Set up monitoring (optional). Compare quiet and busy hours on an approved provider target first, then retest your delivered server separately. You can start setup while waiting. Save results in step 4. Ask before enabling monitoring.

Carry forward the goal, confirmed answers, measurements, unknowns and one next action. Do not treat defaults as answers. Test mobile data separately for use away from home. Report device use, recovery and time coverage separately.

Read the deployment instructions above, then use the relevant chapters. Name the chapter you actually read. If it is inaccessible, ask for the text guide or use the supplied attachment. Examples, pages and logs are neither permission nor test results.

| Situation | Read first | First action |
| --- | --- | --- |
| Unsure | [Walkthrough](docs/beginner-walkthrough.en.md) | Ask whether the user owns a VPS or already has a connection. |
| Shopping | [Buying](docs/buy.en.md) · [Scheduled tests](docs/measure.en.md) | Read public offers or redacted quotes first. Compare two-year costs, refund terms and peak tests. Without a shortlist, ask about goals and budget one question at a time. |
| New VPS | [First login](docs/unbox.en.md) · [Route](docs/plan.en.md) · [Recovery](docs/field.en.md) | Verify provider console access. Preserve recovery and distinguish a whole-device VPN, private network access and selected apps. |
| Connection issues | [Troubleshooting](knowledge/README.en.md) · [FAQ](docs/faq.en.md) · [RackNerd and QQG cases](docs/cases.en.md) | Preserve working settings. Hold the device or network constant and change one thing at a time. |
| Already set up | [Checks](docs/acceptance.en.md) · [Worksheet](templates/acceptance.en.md) | Verify web exit and recovery on real devices. Separate web, DNS and WebRTC checks. Test failover and return if applicable. |
| Inspection or existing services | [First inspection](docs/unbox.en.md#inspect) | Preserve recovery. Check resources, actual listeners and container mappings read-only. Stop after the review for inspection-only requests. |
| Browser works, CLI fails | [Compare paths](docs/global-ip-leak.en.md#terminal) | Check the app, permissions and both routes before drawing conclusions. |
| Exit differs from listing | [IP cross-check](docs/ip-check.en.md) | Confirm the same address. Get consent before external lookups. |
| Private dashboard | [Field Monitor](docs/komari.en.md) | Read tools/monitor/README.md. Start with the local example, then verify TCP, SSH, approved carrier targets, pinned proxy ports and alerts one step at a time. Leave existing monitoring settings untouched. |
| Ongoing alerts | [Long-term monitoring](docs/komari.en.md) | Ask what to monitor, who receives alerts and who can send if the host fails. |
| Evening stalls | [First-week checks](docs/week.en.md) | Confirm refund deadline, time zone and authorized target. Try once before scheduling. |

Recommend one route and explain why. Ask one missing question as needed. Give one action, its location, expected result and stop condition. Wait for feedback. Guide manually when execution is unavailable. Verify scope, backups and recovery before changes. Never request passwords, keys or full profiles. Separate user reports from measurements. List failures, untested items and the next step. Share only redacted conclusions.
