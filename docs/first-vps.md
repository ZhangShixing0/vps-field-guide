# 从面板到第一个可验证的节点

**[简体中文](first-vps.md)** · [English](first-vps.en.md)

## 第一次登录，先给自己留一条回来的路

1. 在服务商面板确认系统、公网地址、SSH 端口和登录用户。保存面板恢复方式，打开 VNC 或串行控制台，实际退出再登录一次。面板密码、服务器账户密码和 SSH 私钥各有用途。
2. 在自己的电脑上为这台机器生成独立的 SSH 密钥。给私钥设置口令，公钥交给服务器，私钥留在本机。通过面板控制台运行 `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`，与首次 SSH 连接显示的主机指纹核对。缺少该文件时先查看服务端实际启用的 HostKey。
3. 保留已经登录的终端，在**第二个终端**用新密钥登录。备份私钥、节点配置及证书恢复材料，另存解密所需信息，并在临时目录实际解密一次。确认控制台和密钥登录都可用后，再收紧公网 SSH 认证。
4. Ubuntu 改 SSH 配置后，先用 `sudo sshd -t` 检查语法，用 `sudo sshd -T` 看实际生效的认证选项。有 `Match` 条件时用 `-C` 指定对应用户和连接条件。保留旧会话，重载后再从新终端验证。安装系统安全更新；安排重启前，确认能够从面板恢复。[Ubuntu OpenSSH 文档](https://ubuntu.com/server/docs/how-to/security/openssh-server/)

## 先选一种连接

| 你要完成的事 | 从哪里开始 | 第一项通过标准 |
| --- | --- | --- |
| 让设备使用网络层 VPN，包括访问自己的内网 | 下面的 WireGuard 路线；先确认接入网络允许 UDP | 客户端产生流量后，服务器看到近期握手和收发计数 |
| 在 FlClash 里选节点和自动主备 | 先完成一条 TCP 代理，分别验证服务端入站、客户端出站和真实网页；再添加备用 | 手选每个节点，独立打开 HTTPS 网页，观察出口 |

### 在空白 Ubuntu VPS 上搭 WireGuard

需要可管理的 Ubuntu VPS、可入站的 UDP 端口、供应商控制台，以及已安装 `curl` 的服务器。下面采用上游交互安装器。它会以管理员权限安装软件并设置系统服务和网络规则；已有业务的机器先备份并检查端口冲突。已核对下载内容和安装选项，此路线尚待新机实测回报。[安装器固定版本](https://github.com/angristan/wireguard-install/tree/76c22c1f7cbd8fef329434c1ad33697bc6336bdb) · [WireGuard 官方入门](https://www.wireguard.com/quickstart/)

在服务器普通用户的空目录下执行，遇到校验失败就停止：

```bash
curl -fLO https://raw.githubusercontent.com/angristan/wireguard-install/76c22c1f7cbd8fef329434c1ad33697bc6336bdb/wireguard-install.sh
printf '%s  %s\n' e47b7754f954e147cc8db98d3c734488d285790409dcb55b06b0e5ad8f9098e9 wireguard-install.sh | sha256sum -c -
```

看到 `OK` 后审阅脚本，再运行：

```bash
sudo bash ./wireguard-install.sh install -i
```

记下向导中选定的公网入口、**UDP** 端口和客户端配置文件保存位置。云防火墙放行同一 UDP 端口，保留管理入口；一台使用一个客户端配置。通过已验证的 SSH 连接安全取回配置，在 WireGuard 客户端导入并启用。客户端文件及其二维码含私钥。

打开一个平常能访问的 HTTPS 网站，在服务器运行 `sudo wg show`。确认该对端出现近期握手，主动刷新网页时收发计数增长。若目标是所有公网流量经 VPS，再用两个出口查询站点核对实际地址；只路由内网时，测试自己的内网服务。IPv4 和 IPv6 应按各自的路由目标分别验证。没有近期握手时，从入口地址、端口、客户端公钥及两侧防火墙查起。

### 想复现双节点的读者

本案例使用 VLESS + REALITY 和 Trojan + TLS，读配置时要区分客户端与服务端。下面是 Xray 上游示例；使用 sing-box 时应对照其自身配置格式。先让主节点单独通过，再添加备用，便于定位哪一步改变了结果。[REALITY 示例](https://github.com/XTLS/Xray-examples/tree/main/VLESS-TCP-XTLS-Vision-REALITY) · [Trojan TLS 示例](https://github.com/XTLS/Xray-examples/tree/main/Trojan-TCP-TLS%20(minimal)) · [sing-box 配置](https://sing-box.sagernet.org/configuration/)

为自己的服务生成凭据，启用证书校验；使用固定证书指纹时，把换证与客户端同步更新写入维护记录。检查拟用端口是否已有网站或证书签发服务占用。案例中的 TCP 80 承载带 TLS 的 Trojan，是已有证据支持的一次端口变更。给自己的机器选端口时，应从监听状态、防火墙与实际客户端测试出发。

如果使用 Hysteria 2，默认 QUIC 使用 UDP。同一端口数字上的 TCP 测试成功，只证明 TCP 能到达。先对齐客户端和服务端版本、认证和 TLS 参数，再按超时、认证失败、证书校验失败分别排查。[Hysteria 服务端入门](https://v2.hysteria.network/docs/getting-started/Server/) · [官方故障排查](https://v2.hysteria.network/docs/advanced/Troubleshooting/)
