# 刚拿到机器，先试登录

[简体中文](unbox.md) · [English](unbox.en.md) · [在线跟着做](https://zhangshixing0.github.io/vps-field-guide/unbox.html)

<a id="entry"></a>
## 1 · 服务商网页

| 找到这一项 | 怎么用 |
|---|---|
| 系统、地址 | 核对订单，共享地址另查端口映射 |
| 用户、SSH 端口、系统密码 | 与网站账号分开保管 |
| VNC 或串行控制台 | 退出再登录，确认救援可用 |

在 Ubuntu 控制台逐行输入。第一行应显示自己的用户名，第二行记录主机公钥指纹。输入密码时看不到字符很正常。

```sh
whoami
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

## 2 · 自己电脑的 PowerShell 或终端

替换用户名、地址和端口。网页控制台不能粘贴时，长操作放在这个窗口完成。

```sh
ssh -p 22 USER@HOST
```

核对同一算法的指纹再接受。不同或找不到公钥时先向商家核实。登录后再执行 whoami。保留原窗口，按[登录交接](beginner-walkthrough.md#access)验证第二个窗口能用密钥登录。失败时保留原认证方式，通过救援窗口恢复备份。

<a id="tunnel"></a>
## 3 · 手机试用

完成[部署步骤](plan.md)后，私下传递配置。以 FlClash 为例，在配置页添加本地文件，选中新配置，启动并同意系统 VPN 提示。菜单随版本变化。手选主节点，实际打开常用网页，再关 Wi-Fi 用移动数据重试。记录配置、时间和结果。失败就回到原配置，点「我卡住了」。需要隧道时看实际握手，TCP 成功无法证明 UDP。
