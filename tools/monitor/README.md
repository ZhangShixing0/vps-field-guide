# Field Monitor 5.0

[English](#english)

## 先测自己的电脑

从 GitHub 克隆本项目后，在仓库根目录运行 `python tools/field_monitor.py` 即可。Windows 预编译版和源码压缩包的用法如下。

1. 双击 `preview.html` 看演示。演示只使用示例数据，不能连接服务器。
2. Windows 包解压后双击 `FieldMonitor.exe`。未签名，无需管理员权限。不要绕过系统安全提示。源码包可用 Python 3.9 或更新版，在解压目录运行 `python field_monitor.py` 或 `python3 field_monitor.py`，无需额外依赖。使用新版 Chrome、Edge、Firefox 或 Safari。
3. 在本机浏览器点击「连接我的 VPS」。填自己获准测试的 IPv4 和已开放端口，例如 `192.0.2.1@443`，请换成自己的地址。勾选许可，点「开始监测」。无需登录即可检查 TCP 建连。想让 AI 带你做时选「让 AI 带我做」，只复制通用指令。
4. **保留启动窗口**。可以关网页，回到启动窗口按回车重开。暂停会阻止新一轮，已开始的请求可能仍会结束。输入 Q 退出。面板只监听本机随机端口。启动链接含本次访问凭证，不要分享或转发。关机、休眠或退出时无法监测和发出提醒。

## 逐项加上其他卡片

在设置第一步展开「读取服务器资源和三网延迟」才需要 SSH 别名。想改采集间隔，请展开「显示名称、采集频率与延迟提醒」。只测本机到服务器的延迟可保留默认值。

- **跨洋延迟只有几毫秒？** 系统可能经虚拟网卡提前回应。先保留当前结果，再在设置第一步展开「指定本机网卡」，填写电脑当前 Wi-Fi 或以太网的 IPv4（Windows 可运行 `ipconfig` 查看）。本机测线可能从该网卡直连 VPS，确认愿意再使用。只影响这一项 TCP 测试。绑定失败会标为缺测，换网后请核对地址。
- **服务器与三网**。可选。先在本机用 OpenSSH 验证一个已有、可信、低权限的 SSH 别名。通过商家控制台独立核对主机指纹。面板只填别名，不填用户名、密码、SSH 命令或私钥。需要能免交互使用本机密钥，Linux 端有 Python 3 和可读的 /proc。每轮从标准输入执行一次采集脚本，读取 CPU、内存、根分区、各非回环接口总速率和系统负载。不会在服务器安装服务或修改端口。网速为短时采样，虚拟接口可能重复计入。
- 如果别名在独立的 OpenSSH 配置中，可在启动命令后加 `--ssh-config "配置文件路径"`。只使用自己核实过的配置文件，SSH 配置可以执行本机命令。使用默认配置时跳过这一步。
- 在「三网延迟」按实际运营商填最多两个地区、每区三个不同的获准 TCP 测点，格式同上。地区和运营商由你核实。没有就留空。测的是 VPS 到测点的连接，和家中到 VPS 的方向不同。TCP 建连失败率不等于数据包丢失率。
- **节点出口**。每个节点需单独固定到客户端的一个 HTTP 或 mixed 代理端口，且仅绑定 127.0.0.1。面板不修改客户端，也不会自动切换节点。如果只有共用端口，只填第一行，只能说明当前路径。每轮每个已填端口会经代理访问 ipify 和 Cloudflare HTTPS，两站将看到出口地址。预期 IP 只在本地比较，留空时仅检查两站是否一致。不会主动直连回退，但仍应确认客户端对这两站的路由。未覆盖 DNS、WebRTC 或应用内分流。
- **提醒**。每 1 或 5 分钟一次。同类异常连续 3 轮提醒，双站均确认出口不符立即提醒。异常持续时去重，恢复一次。Windows 可额外勾选本机系统通知，展开记录后点「试发提醒」并确认系统展示。PowerShell、勿扰模式或系统策略可能拦截通知。其他系统提供面板提醒。只有独立运行的观察点才能在本机关机时持续检查。
- **隐私**。地址、端口和别名默认在内存中。仅勾选记住后以明文写入 Windows 的 `%LOCALAPPDATA%\VPSFieldGuide\FieldMonitor\settings.json` 或其他系统的 `~/.local/share/VPSFieldGuide/FieldMonitor/settings.json`。不会在重启后自动测线。点击设置中的「停止并清除设置」可移除。统计按本机时间，最多保留本次会话最近七天，重新开始会清空。请勿把面板、配置或启动链接传给别人。

## English

From a repository checkout run `python3 tools/field_monitor.py` at the repository root. For the portable downloads follow the steps below.

1. Open `preview.html` for a network-free example. Extract the Windows package and open `FieldMonitor.exe`. The app is unsigned. Do not bypass system warnings. Alternatively run `python3 field_monitor.py` from the source package with Python 3.9+ and a recent browser. No pip dependencies or administrator rights are needed.
2. Choose **Connect my VPS**. Replace the example with your authorized IPv4 and an open port, e.g. `192.0.2.1@443`. Confirm permission and start. The AI button copies generic instructions without your settings. Leave the launcher open. Press Enter there to reopen the local dashboard or Q to quit. Pause prevents the next round. Already started checks can finish. Never share the launch link, which contains a session capability.
   If an overseas connection takes only a few milliseconds, a virtual adapter may have answered locally. Note the reading, then optionally expand **Choose an adapter** and enter your PC’s Wi-Fi or Ethernet IPv4 (Windows `ipconfig`). This may reach the VPS directly. Only the PC test binds to this address. A failed bind leaves a gap. Recheck the address after switching networks.
3. Expand **Read server resources and carrier latency** in the first step of Settings. **Label, frequency and latency alerts** holds the interval and threshold. Both sections are optional for a local test. Server data requires an existing trusted OpenSSH alias with non-interactive key access to an unprivileged Linux account. Verify the host fingerprint independently beforehand. Enter the alias only. Each round sends a read-only Python 3 script via SSH stdin. It uses /proc and the root disk. Interface rates include virtual interfaces and may double count. No remote installation or public web port.
   For a separate OpenSSH config, append `--ssh-config "path to config"` to the launch command. Use only a trusted local file, as SSH config can run local commands. Skip this for your default config.
4. Add up to two regions of authorized IPv4@port TCP targets in carrier order. Verify the labels yourself and skip unknowns. These measurements run from the VPS. Local checks run from your computer. TCP failures are distinct from packet loss.
5. For exits, use separate HTTP or mixed ports on 127.0.0.1 pinned to each node. One shared port measures only the current route. The app never changes clients. Each configured port contacts ipify and Cloudflare over HTTPS each round. Both see the exit IP. Verify your client routes to those sites. Expected IPs stay local. Without a reference you only get agreement. Checks do not cover DNS or WebRTC.
6. Sample every 1 or 5 minutes. Three consecutive issues trigger one alert. Two matching observations differing from the expected IP alert immediately. Recovery alerts once. Windows users can enable and test local notifications. System settings may suppress them. Dashboard alerts work on other systems. Sleep, shutdown or quitting stops checks. Independent outage detection requires a separate observer.
7. Data stays in RAM for up to seven days of the current session, using local time. Restarting checks resets history. Optional saved settings are plain text under `%LOCALAPPDATA%\VPSFieldGuide\FieldMonitor\settings.json` on Windows or `~/.local/share/VPSFieldGuide/FieldMonitor/settings.json` elsewhere. No automatic restart. Use **Stop and forget** to clear settings. Keep links and settings private.
