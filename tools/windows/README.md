# FieldProbe 4.0

解压后打开 FieldProbe.exe。无需安装或管理员权限，程序未签名。按右上角「中文」或「EN」切换语言。第一次使用可把每轮次数填 1，确认地址和端口正确后再定时。只测自己的或商家允许测试的地址，不输入密码。

Extract the ZIP and run FieldProbe.exe. No installer or administrator access is required. The app is unsigned. Use 中文 or EN at the top right. Try one test per round before scheduling. Use only authorized targets. Never enter a password.

## 首周观察 / First-week checks

在右上角点「首周观察」，填写获准测试的 IPv4 和已开放的 TCP 端口。支持直接粘贴 IPv4@端口。对照地址默认收起。点「试一次」，再按退款期限选 1、3 或 7 天，1 或 5 分钟，电脑或北京时间。点「开始观察」。点「查看报告」直接阅读，在结果文件夹查看 week.html 与 samples.csv。默认在本机用户的 LocalAppData 下保存。保留窗口，可最小化。睡眠跳过，停止或关机后新开一轮。首周观察不读取或生成续测文件。

Choose First week. Enter your IPv4 and open TCP port separately or paste IPv4@port. Comparison addresses are optional. Click Test once. Select 1, 3 or 7 days at 1 or 5 minute intervals and local or Beijing time. Click Start monitoring. View report opens week.html. Find samples.csv in the same results folder. You can minimize. Sleep gaps stay missing. Start a fresh run after stopping or shutting down. First week does not use resume files.

## 线路实测 / Connection checks

选「买前对比」或「已购 VPS」。先点「开始测试」，完成后点「查看报告」。只测一次可把每轮次数改为 1。选「定时测」可编辑检测时刻和天数。结果文件夹中的 `report.html` 只统计线路表现。要生成完整验收报告，请将已购 VPS 的 `measurements.json` 导入手册验收页，补充设备上的实际结果后下载 HTML 或 Markdown。

Choose Compare offers or My VPS. Set tests per round to 1 for a quick check. Select Run test and then View report. Schedule reveals times and days. Local `report.html` covers the connection only. For full verification, import `measurements.json` from My VPS into the report page, add real device checks and download HTML or Markdown.

如果需要自行编译，请进入源码目录（压缩包内的 source 文件夹），审查后在 Windows PowerShell 中运行 ./build.ps1。仅测授权目标。保持唤醒和联网。只导入 measurements.json。续测文件含地址，留在本机。

To build from source, open the source directory in Windows PowerShell, review the files and run ./build.ps1. Test authorized endpoints only. Stay awake and online. Import measurements.json only. Keep the resume file private.
