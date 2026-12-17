# 把第一台设备连上 VPS

**[简体中文](first-vps.md)** · [English](first-vps.en.md)

## 已经有配置文件，怎么打开？

- **拿到 WireGuard 的 `.conf` 文件或专属二维码**，先从 [WireGuard 官网](https://www.wireguard.com/install/)安装对应客户端。电脑选「从文件导入隧道」，手机可以扫这台设备专用的码。检查名称，再启用连接。
- **拿到 FlClash 能用的 `.yaml` 配置**，在「配置」里添加本地文件，选中刚导入的那份。先手动选一个节点，启动连接。如果手机请求 VPN 权限，确认来自刚打开的应用再允许。
- **只有 IP、用户名和密码**，这三样用来登录服务器。先看下面的搭建方法。千万别把登录密码填到代理客户端里。

二维码和配置文件可能包含私钥或密码，留在自己的设备上。打开一个常用网页，再[检查网页实际用了哪个出口](acceptance.md)。能正常打开并且出口符合预期，可以跳过安装步骤。

### 导入成功，为什么还是旧节点？

例如你下载了「手机新版」，打开连接记录却还是昨天的节点。回到配置页看**当前选中**的是哪份文件，选中新版后再打开一个网页。若有自动更新，也看一眼更新后地址有没有变回去。先保留能用的那份，待新配置通过再清理。

## 还没搭好，先选一种方法

先[确认自己能重新登录](unbox.md#inspect)。装软件和改网络规则都有可能影响已有服务。有正在工作的节点时，先检查端口、备份配置，别直接运行新机安装器。

**准备用 FlClash**，看[怎样搭一个可导入的 TCP 节点](beginner-walkthrough.md#build)。打开第三步的「查看搭建示例和客户端设置」，按服务端、客户端的顺序做。接下来这一段可以跳过。

**准备用 WireGuard**，先确认商家允许 UDP。想让所有网站经过 VPS，和只访问家里设备，路由设置不同。只访问内网时，家里也要有可达的设备接入。没想好可以先[按用途选路线](plan.md)。

<details>
<summary>在空白 Ubuntu VPS 上安装 WireGuard</summary>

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

</details>

## 电脑已经能用，如何再连一部手机？

先保留已连通的设备。下面只适用于上文固定版本的 WireGuard 安装器。若使用商家面板或其他安装方式，回到原工具找「新增客户端」，不要重复安装。

1. **在服务器**，回到已核对过脚本的目录。先用 `sudo bash ./wireguard-install.sh client list` 看设备名。记下电脑那一项，别把列表贴进聊天。
2. **给手机单独签发**。确认 `phone01` 未使用，再运行 `sudo bash ./wireguard-install.sh client add phone01`。记下工具显示的文件路径。在私密屏幕上操作，二维码和配置都包含私钥。两台设备不要共用同一份。
3. **在新设备**，从 [WireGuard 官网](https://www.wireguard.com/install/) 找到对应客户端。只导入这台设备的配置。没有二维码时，使用已验证的 SSH 文件传输取回文件。若账户没有读取权限，停下来核对文件所有者，不要开放公共下载或放宽全局权限。

### 按设备导入

- **Windows**　用已核对主机指纹的 SFTP 连接，把这一台的 `.conf` 下载到自己的非同步文件夹。在 WireGuard 选择从文件导入隧道，核对名称后启用。
- **安卓**　打开 WireGuard，在添加隧道时扫描电脑私密屏幕上刚生成的手机码。没有码时通过自己的 USB 连接传入文件，选从文件导入。确认 VPN 权限提示来自该应用。
- **iPhone / iPad**　在 WireGuard 添加隧道，扫描该设备的专属码。也可在本机「文件」中选对应配置。核对应用后允许添加 VPN 配置。
- **macOS**　用已经核对身份的 SFTP 连接在本机私密目录保存专属文件。从 WireGuard 菜单导入该文件，按系统提示授权后启用。

### 如何确认两台设备能同时用？

手机先连 Wi-Fi 打开熟悉的网页，再关闭 Wi-Fi，用移动数据打开同一页。回到电脑重新加载网页。到服务器分别看两个对端的近期握手与收发变化，再核对预期的网页出口或内网服务。每项单独记录，手机失败时保留电脑原配置。实测前不要勾选通过。

**停用或丢失手机**　先在手机关闭对应隧道。需要撤销服务器端权限时，先确认备用登录可用，再核对名称和影响。仅当确认撤销的是刚才的手机时，在同一脚本目录运行 `sudo bash ./wireguard-install.sh client revoke phone01`。重新查看列表，确认电脑仍可用。撤销后要重新签发才能再连。不要上传二维码、配置或未脱敏记录。

<details>
<summary>进阶 · 想像实测案例那样再加一条备用线路？</summary>

本案例使用 VLESS + REALITY 和 Trojan + TLS，读配置时要区分客户端与服务端。下面是 Xray 上游示例；使用 sing-box 时应对照其自身配置格式。先让主节点单独通过，再添加备用，便于定位哪一步改变了结果。[REALITY 示例](https://github.com/XTLS/Xray-examples/tree/main/VLESS-TCP-XTLS-Vision-REALITY) · [Trojan TLS 示例](https://github.com/XTLS/Xray-examples/tree/main/Trojan-TCP-TLS%20(minimal)) · [sing-box 配置](https://sing-box.sagernet.org/configuration/)

为自己的服务生成凭据，启用证书校验；使用固定证书指纹时，把换证与客户端同步更新写入维护记录。检查拟用端口是否已有网站或证书签发服务占用。案例中的 TCP 80 承载带 TLS 的 Trojan，是已有证据支持的一次端口变更。给自己的机器选端口时，应从监听状态、防火墙与实际客户端测试出发。

如果使用 Hysteria 2，默认 QUIC 使用 UDP。同一端口数字上的 TCP 测试成功，只证明 TCP 能到达。先对齐客户端和服务端版本、认证和 TLS 参数，再按超时、认证失败、证书校验失败分别排查。[Hysteria 服务端入门](https://v2.hysteria.network/docs/getting-started/Server/) · [官方故障排查](https://v2.hysteria.network/docs/advanced/Troubleshooting/)

</details>
