# Hysteria 2 一直 Timeout，先查哪一段？

**[简体中文](hysteria-timeout.md)** · [English](hysteria-timeout.en.md)

[首页](../README.md) · [VPS 自建 VPN 常见问题与排查手册](faq.md) · [验收表](../templates/acceptance.md)

先保留能工作的节点。手选 Hysteria 2，打开两个平时能访问的 HTTPS 站点，同时看客户端日志。只有测速按钮变红、网页仍能通过该节点打开时，先查测速网址和超时阈值。两个网页也失败时，再往下查。

![从手机重试到服务器收包，先确认时间和端口，再按零包、只有入站、双向有包分别排查](figures/udp-window.svg)

## 为什么新机也会超时

Hysteria 2 用 QUIC，连接需要 UDP。能 SSH、能 ping、TCP 443 能通，都没有测到同一条路径。[一位用户的同机测速](https://x.com/williamlong/status/2121906326855098875)讨论连接后的速度，[QQG 线路测评](https://x.com/gwvpsceping/status/2128883815573852547)主要测 TCP。两项都不能回答你家网络能否完成这次 QUIC 握手。

在 [QQG 实录](cases.md#udp)里，Windows 上 REALITY 能用，Hysteria 2 超时。安卓同一部手机切换 Wi-Fi 与移动数据，两种网络下 Hysteria 2 都超时。手机用移动数据重试时，服务器公网网卡在两分钟内收到的目标 UDP 443 包数为 **0**。这次可以先查发送端和入站路径。我们没有定位到丢包的具体一跳，也没有据此判定整条产品线限制 UDP。

### 先分清超时和认证失败

日志里是 `timeout: no recent network activity`，先确认应用连的是当前服务器，地址、UDP 端口和服务端监听一致。如果看到 `authentication error`，先对照两端的认证设置。碰到证书错误，核对名称、时间和信任来源，不要为测试关闭校验。[Hysteria 官方报错说明](https://v2.hysteria.network/docs/advanced/Troubleshooting/)

## 用一次两分钟的对照缩小范围

先看手机上的时间，记下现在选中的节点。在 Wi-Fi 下手动打开网页，再关掉 Wi-Fi，等手机显示 4G 或 5G 后打开同一页。两次都超时，先换回能用的节点。

如果你有这台服务器的管理权限，再对照同一时间的服务器记录。没有记录就写「没查到」，不能当成「服务器没收到数据」。

<!-- packet-walkthrough -->

<details>
<summary>能管理服务器？再核对这两分钟的收包记录</summary>

1. 记下活动配置、地址、地址族、实际公网 UDP 端口和时间。若使用端口映射或跳跃，同时记录外部端口范围和内部监听端口。确认订阅没有指向旧地址。
2. 在 Ubuntu 上看监听和网卡。下面假设实际入口是 UDP 443。替换成你的端口。容器部署还要核对 UDP 映射和容器内监听。

```sh
date -u
ip -br addr
sudo ss -lunp
sudo ufw status verbose
```

3. 如果已安装 tcpdump，在公网接口观察包头。将示例网卡名换成上一步查到的名字。开始后再让手机断开并重新连接，记下每次重试时间。没有 sudo 权限或抓包失败应记为未测。

```sh
sudo timeout 120 tcpdump -nn -q -i ens3 'udp port 443'
```

4. 按源、目的和时间区分收发，排除其他访问。跳跃端口用实际范围，如 `udp portrange 41000-41100`。检查结束时内核丢包统计。无法确认网卡时先用 `-i any` 找流量，同一包可能重复出现。不要公开原始输出。

| 看到什么 | 下一步 |
| --- | --- |
| 没有对应监听 | 核对服务名、启动日志、绑定地址、IPv4/IPv6 和映射。先恢复监听 |
| 重试窗口内零入站 | 核对客户端解析到的 IP、是否真的发包、云防火墙 UDP 规则。保持手机和配置不变换网络复测 |
| 有入站，未见回复 | 查主机防火墙计数、转发、进程日志和双方混淆设置。确认观察了正确的回程接口 |
| 双向有包，仍超时 | 检查客户端能否收到回复。对照两端日志区分握手、证书、认证和后续目标连接 |
| 明确报证书或认证错误 | 按[官方错误说明](https://v2.hysteria.network/zh/docs/advanced/Troubleshooting/)核对时间、服务名、信任链或指纹、凭据。保留证书校验 |

</details>

## 什么时候换备用

如果只有移动数据能用，保留这组对照再查 Wi-Fi 路径。如果两种网络都失败，而你今天就需要备用，可以单独试另一条已获准使用的 TCP 入口。保留原配置，每次只改一个条件。QQG 上同一 Trojan 服务从 TCP 8443 改到 TCP 80 后通过了测试，仍使用 TLS。这只是一次端口对照，照搬前须检查占用和服务商规则。

**验收**。两种接入网络各做两次新连接。记下真实网页结果、最终节点和错误。恢复原选择，撤掉临时开放的端口。只有 TCP 备用成功时，报告写“备用可用，UDP 原因待查”。

---

[FlClash 开了全局，为什么还能看到本地公网 IP？](global-ip-leak.md) · [首页](../README.md) · [VPS 自建 VPN 常见问题与排查手册](faq.md) · [验收表](../templates/acceptance.md)
