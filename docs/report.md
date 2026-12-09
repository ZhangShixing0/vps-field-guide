# 生成本次 VPS 验收报告

失败优先，其次是冲突、缺项、待复核。全部满足才显示通过。可随时导出部分报告。未提供服务器快照会保留缺项。结果仅适用于本轮网络和时间。

## 哪些结论需要亲自验证

工具会统计每轮 Ping、TCP 和可选的 HTTPS 出口对照。请核对采样时间、网络和目标编号。若结果不理想，保留失败报告，排查后另存复测版。

控制台恢复、实际应用、DNS、WebRTC、IPv6、备用接手和回切需要各自的证据。网页不会读取 SSH、连接服务器或替你判定这些项目。换服务器前先导出，再清除旧记录。

[怎样验收](acceptance.md) · [主备演练](failover-test.md) · [详细记录表](../templates/acceptance.md)

<a id="server"></a>
## 可选的 Ubuntu 服务器检查

解压工具包，阅读 server_check.py。它只运行本机查询，输出检查时间、SSH 配置测试状态与三项默认设置、非回环监听端口和 Ubuntu 重启标记。缺少权限或工具时相关项目可能为 unknown。端口和时间仍可能敏感，分享前检查。

在**自己的电脑**打开解压目录的终端，替换 USER 和 HOST，按实际 SSH 配置连接。下面使用默认端口。自定义端口可使用已验证的 SSH 主机别名。若远端已有同名文件，先换一个未占用的文件名。不要覆盖已有检查记录。

```sh
scp server_check.py USER@HOST:~/server_check.py
ssh USER@HOST
```

在 **VPS** 上检查脚本后执行。需要查看 SSH 配置时才使用管理员权限。命令仅将结果输出到终端。

```sh
sudo python3 -I ~/server_check.py
```

将完整 JSON 保存到本机 UTF-8 文本文件 server.json，在上方选择文件导入。若不想授予管理员权限，可去掉 sudo，SSH 状态会保持未知。脚本不会修改 SSH、防火墙或服务。sshd -t 报错时先暂停变更，单独查看错误。默认值不能证明某个账号能登录，重启标记缺失也不能保证系统已更新。


### 直接保存到电脑

上传并核对脚本后，如果登录账号已有足够权限，可以在本机终端运行下面这行。换成未使用的文件名，打开确认只有 JSON。Windows 请用 PowerShell 7 输出 UTF-8，或按上面的方法手动保存。请勿分享登录信息。

```sh
ssh USER@HOST "python3 -I ~/server_check.py" > server.json
```
