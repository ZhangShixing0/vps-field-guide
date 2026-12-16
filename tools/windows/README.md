# FieldProbe

4.0 · 首周观察 / First-week checks

在右上角点「首周观察」，填自有 IPv4@开放的 TCP 端口。网关与获准参照地址可留空。先试一次，再按退款期限选 1、3 或 7 天，1 或 5 分钟，电脑或北京时间。点「结果」查看 week.html 与 samples.csv。默认在本机用户的 LocalAppData 下保存。保留窗口，可最小化。睡眠跳过，停止或关机后新开一轮。首周观察不读取或生成续测文件。

Choose First week. Enter your own IPv4@open TCP port and optional authorized controls. Click Test before starting. Select 1, 3 or 7 days at 1 or 5 minute intervals and local or Beijing time. Results opens a LocalAppData folder with week.html and samples.csv. You can minimize. Sleep gaps stay missing. Start a fresh run after stopping or shutting down. First week does not use resume files.

## 原有定时测线 / Scheduled checks

解压后运行 FieldProbe.exe，或在 Windows PowerShell 中审查后运行 ./build.ps1 自行编译和测试。仅测授权目标。保持唤醒和联网。只导入 measurements.json。续测文件含地址，留在本机。

Extract and run FieldProbe.exe or review and build with ./build.ps1 in Windows PowerShell. Test authorized endpoints only. Stay awake and online. Import measurements.json only. Keep the resume file private.
