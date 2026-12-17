# 两条社区建议，怎样用在自己的 VPS 上

下面以 Ubuntu 24.04 为例。还没进过服务器，先看[第一次登录](unbox.md)。如果你只想看晚上会不会慢，直接[安排测线](measure.md?scope=host)。

<a id="access"></a>
## 换密钥前，先确认还能登录

例如电脑提示 `Enter passphrase for key`，这是在本机解锁私钥。若仍要输入服务器账户密码，就还没验证单独使用密钥能否登录。先留着原来的连接，确认[公钥和私钥分别放在哪里](https://ubuntu.com/server/docs/how-to/security/openssh-server/)。

<details>
<summary>查看安全检查和第二个窗口的操作</summary>

[社区原帖 · @cc6pazpo](https://x.com/cc6pazpo/status/2127285477614977477) 提醒新机用户把登录、防火墙、更新和应用部署一起检查。这里按风险重新排列顺序，示例面向 Ubuntu 24.04。不同镜像的初始用户、服务名和防火墙不同。

### 第一步　留着旧窗口，先做只读检查

在服务商面板打开救援控制台，确认能重新登录。保留当前 SSH 窗口。把私钥和节点配置做加密备份，另存恢复口令，在新目录试解密。不要把私钥、控制台密码、配置全文或访问令牌发给别人。

```sh
id
sudo sshd -t
sudo sshd -T | grep -E '^(port|permitrootlogin|pubkeyauthentication|passwordauthentication|kbdinteractiveauthentication|authenticationmethods) '
systemctl is-active ssh.service ssh.socket
sudo ss -lntup
sudo ufw status verbose
```

逐条执行。权限不足、命令缺失、配置校验报错都要停下来查。ssh.service 与 ssh.socket 的状态取决于启动方式。使用其他防火墙时另查对应规则。

**我们的记录。** QQG 交接时曾看到 `pubkeyauthentication no`。即便公钥文件已写入，这个值仍会阻止相应的公钥认证。看到这个结果就先处理密钥登录，保留原来的恢复通道。

### 第二步　用第二个终端登录

准备有 sudo 权限的日常账号。只把公钥放进目标用户的授权文件。先从可信控制台核对 SSH 主机指纹。下面在自己电脑的新终端执行。换成真实账号、地址、端口和本地私钥路径。示例不复用已有连接。

```sh
ssh -S none -o IdentitiesOnly=yes -o PreferredAuthentications=publickey -i KEY_PATH -p PORT USER@HOST
```

如果 Windows 版 OpenSSH 不支持连接复用选项，可以去掉 `-S none`，确保是独立的新连接。私钥解锁口令可以在本地输入。登录后用 `id` 核对身份，再用 `sudo -v` 验证提权。sudo 可能按策略要求本机账号密码。使用多因素登录的读者要保留已有第二因素，并按原策略验证。

### 第三步　确认生效值，再收紧登录

- 先备份要修改的配置。Ubuntu 通常在主配置前部载入片段。许多选项采用先读到的值，文件叫 `99-safe.conf` 也可能没有覆盖早先设置。
- 有 `Match` 条件时，要按真实连接上下文验证。在服务器上用实际账号、客户端主机名、来源地址、服务器本地地址和端口替换下面占位符。保留旧会话。
- 对仅允许密钥且不使用交互式 MFA 的策略，核对公钥开启、密码和键盘交互关闭，以及认证方法是否符合预期。仅关闭 root 的密码仍可能允许 root 密钥登录。决定禁止 root 远程登录前，先验证替代管理员和服务商恢复流程。停用密码认证不等于要删除本地控制台密码。

```sh
sudo sshd -T -C user=USER,host=CLIENT_NAME,addr=CLIENT_IP,laddr=SERVER_IP,lport=PORT
```

语法检查通过后，在维护窗口按实际服务方式应用变更。仅调整认证且 ssh.service 正常运行并支持 reload 时，可使用 `sudo systemctl reload ssh.service`。改端口是另一项操作，先确认云侧规则、主机规则和实际监听者。若由 ssh.socket 监听，单改服务配置可能还需要重新加载 systemd 配置与套接字。验收前保持原入口可恢复。

**通过条件。** 再开独立终端，确认指定密钥仍能登录并提权。若策略为仅密钥，再用下面的无交互检查观察服务端提供的认证方式。只执行一次，避免触发封禁。不要把网络超时、主机指纹错误、账号错误或无密码输入导致的失败算作通过。

```sh
ssh -v -S none -o BatchMode=yes -o PubkeyAuthentication=no -o PreferredAuthentications=password,keyboard-interactive -p PORT USER@HOST
```

结合调试输出中的服务端认证列表、实际密钥登录和有效配置判断。本轮只用来核对服务端提供的方式，BatchMode 会禁止交互式密码输入，不能仅凭失败判定密码已关闭。只允许 publickey 的情况下，若仍出现 password 或 keyboard-interactive，继续查配置。不要公开原始日志。若验证失败，用旧会话恢复刚备份的文件，再检查语法、应用并重新登录。旧会话不可用时走控制台。

### 第四步　上线前再看一遍公网入口

| 看哪里 | 可操作的检查 | 判断 |
| --- | --- | --- |
| 登录历史 | 可用时查看 `sudo lastb -n 10`、`last -n 10` 和 `sudo journalctl -u ssh --since today` | 失败尝试不能证明入侵。发现陌生成功登录要保留记录、限制访问并调查。日志为空也不能证明安全 |
| 云规则与主机 | 把实际需要的服务逐项列出，分别核对 TCP、UDP、IPv4 和 IPv6 | 云防火墙与主机规则都要符合预期。不要习惯性开放 80 或 443 |
| 容器和面板 | 如使用 Docker，查看 `docker ps --format '{{.Names}} {{.Ports}}'`。本机专用服务检查是否仅绑定回环地址，容器内部服务可考虑取消主机端口发布 | Docker 发布端口可能绕过部分 UFW 规则。再从另一网络测试自己有权检查的主机和端口 |
| 更新与日志 | 检查 `apt list --upgradable`、自动更新策略和重启提示，给升级留维护窗口 | 更新后重新核对管理口、节点和出口。Fail2ban 按需配置并验证实际日志来源和解封路径 |
| 应用与 AI 辅助部署 | 关闭调试，审查脚本改动和对外监听，核对版本库暂存内容 | 把文件加入 .gitignore 无法撤销已经公开的秘密。发生暴露要先撤销和轮换 |

在 Windows 上，可从另一网络执行 `Test-NetConnection HOST -Port PORT` 检查自有 TCP 端口。只监听本机的管理口若在公网仍可连接，优先查端口映射、反向代理和另一地址族。UDP 需要真实协议测试。改 SSH 端口和安装 Fail2ban 均为按需选择。

资料：[Ubuntu OpenSSH](https://ubuntu.com/server/docs/how-to/security/openssh-server/) · [Ubuntu 自动更新](https://documentation.ubuntu.com/server/how-to/software/automatic-updates/) · [Docker 防火墙](https://docs.docker.com/engine/network/packet-filtering-firewalls/)

</details>

<a id="backup"></a>
## 两条线路能应付哪种故障？

一台服务器上的两个节点可以互相替代部分连接故障。如果服务器本身关机，两条连接都会受影响。先弄清你要防哪一种故障。

<details>
<summary>查看分时测试和备用线路的操作</summary>

[社区原帖 · @JustLikeBit](https://x.com/JustLikeBit/status/2130189634915164359) 提出了三种使用场景。这种拆分很有价值。到底部署哪些入口，取决于下面三项测试。

### 日常　先确定一条基线

对已有 REALITY 入口，在电脑和手机分别手选，打开两个常用 HTTPS 目标，记录实际节点、出口和失败次数。保留证书及身份校验。核对两端兼容性、时间和服务端到目标的可达性。使用自己控制或获准使用的测试目标。同机房、热门品牌或陌生站点都无法保证长期兼容。不要把第三方扫描或借用证书写成默认步骤。

### 晚高峰　用同一组请求做对照

1. 先确认候选入口能独立完成握手和实际请求。Hysteria 2 依赖 UDP。若这一步失败，标为不可用并转入收包排查。
2. 固定设备、接入网络、目标和出口策略。若不同入口使用不同上游，把差异写入记录。白天和当地晚高峰各做一轮，尽量跨两三天重复。
3. 用独立测试配置轮流手选 A 和 B，按 A、B、B、A 顺序交替。每个时段每条先测至少五次新请求。记录成功次数、超时、首字节时间及总时间。再用同一份获准下载的小文件比较稳定吞吐，留意套餐流量。
4. 对成功样本比较中位数和最慢一次。同时单列失败数，避免只留下跑通的结果。两条都经过同一上游时，要另测上游故障。浏览器、手机和长连接分别记录。

Windows PowerShell 示例。仅在测试客户端确实提供 HTTP 或 mixed 代理时使用。把 17890 换成实际端口，确保所选节点承载这条新请求。示例站点会看到请求来源，可换成自己的 HTTPS 回显站。

```powershell
curl.exe --proxy http://127.0.0.1:17890 --noproxy invalid.example --max-time 12 -sS -f -w "\nHTTP=%{http_code} TTFB=%{time_starttransfer}s TOTAL=%{time_total}s\n" https://api.ipify.org/
"exit=$LASTEXITCODE"
```

每次启动新的 curl。这里用保留的示例域名覆盖环境中的代理例外，避免目标被意外排除。记录时间、正文是否符合预期、退出码和最终节点。回显站测得的首字节时间不能代表大文件速度。原始地址留在本地。12 秒仅是本例单次请求的截止时间，不能拿来测完整回切。

**我们的记录。** QQG 上安卓通过移动数据重试时，对应网卡两分钟内没有观察到匹配的 UDP 443 入站包。无法确定在哪一跳丢失。我们采用实测可用的 REALITY 与 Trojan 作为同机双入口。TCP 80 的成功仅适用于那次环境。另一次隔离演练中，快速失败约 1.5 秒切到备用，TLS 静默时用了 17.265 秒。两次演练的故障类型不同。没有证据表明 Hysteria 2 在所有晚高峰都更快。

### 整机或上游失联　先画出共同依赖

| 故障 | 同机双入口 | 另一个真正需要验证的条件 |
| --- | --- | --- |
| 一个进程或一个端口失效 | 可能接手 | 自动组实际选中备用，新请求成功，恢复后能回切 |
| 服务器整机离线 | 两条都会受影响 | 备用使用独立机器并能独立提供服务 |
| 共同固定出口中断 | 两条都可能失败 | 按预先选择的策略中止请求，或只切换到获准的另一个出口 |
| 本地设备网络异常 | 两条都可能失败 | 同网换设备、同设备换网，分别对照 |

[Cloudflare 普通代理](https://developers.cloudflare.com/dns/proxy-status/)面向受支持的 Web 流量，有[协议和端口边界](https://developers.cloudflare.com/fundamentals/reference/network-ports/)。它不能直接接管任意 TCP、UDP 或现有 REALITY 入口。源站不可用时也无法替它运行服务。代理 DNS 记录不能抹掉历史记录、其他直连子域名或应用泄露。只在业务兼容且符合服务条款时评估。网站使用 [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/) 时还要验证源站证书。任何限制源站访问的规则都要给管理通道留出已验证的恢复路径。

若目标是避免上游失效时意外直出，只在隔离副本里模拟故障，向不含敏感信息的回显页发新请求。记录预期是中止还是切到允许的出口。出现未经允许的直出即为失败。恢复原配置并复测。不要在正在工作的主机上断网演练。

继续阅读 [Hysteria 排错](https://v2.hysteria.network/docs/advanced/Troubleshooting/) · [性能条件](https://v2.hysteria.network/docs/advanced/Performance/) · [REALITY 项目说明](https://github.com/XTLS/REALITY) · [双机实录](cases.md)

</details>

<a id="record"></a>
## 可复制的验收记录

例如「周三晚上主路 9 次成功、1 次超时，备用 10 次都成功」。这能比较当晚两个入口。还想知道自动切换要等多久，单独做一次[主备演练](failover-test.md)。

<details>
<summary>展开记录表，比较白天和晚高峰</summary>

| 时段与网络 | 线路 | 成功 / 总数 | 成功请求的首字节中位数 / 最慢耗时 |
| --- | --- | --- | --- |
| 白天 | A | | |
| 白天 | B | | |
| 晚高峰 | A | | |
| 晚高峰 | B | | |

另记时区、目标、失败类型和出口是否符合预期。

</details>

另记控制台恢复、新密钥登录、提权、公网端口、故障切换、回切、旧连接和共同上游测试。没有做的项目写“未测”。公开分享时删除公网地址、用户名、订阅、凭据、密钥、二维码和日志标识。
