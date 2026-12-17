import {routes} from '../knowledge/routes.mjs'
export const groups=[
[['我的 VPS · 5.0','My VPS · 5.0'],['buy','怎样挑选 VPS','Choosing a VPS'],['unbox','第一次登录与安全检查','First sign-in and safety'],['plan','选择搭建路线','Plan my setup'],['measure','晚高峰怎么测','Testing at peak hours'],['assistant','AI 部署','AI setup'],['report','生成验收报告','Generate report']],
[['从零开始','Start here'],['beginner-walkthrough','从买机到验收','Purchase to verification'],['first-vps','在设备上使用 VPN','Connecting a device'],['field','SSH 交接与晚高峰测试','SSH handover and peak hours']],
[['故障排查','Troubleshooting'],['diagnose','按症状排查','Choose a symptom'],['faq','常见问题 24 问','24 common questions'],['hysteria-timeout','Hysteria 2 超时','Hysteria 2 timeouts'],['global-ip-leak','全局模式与本地 IP','Global mode and local IPs'],['failover-test','主备切换与回切','Failover and failback']],
[['按症状查找','By symptom'],...routes.map(x=>[x.id,...x.title])],
[['验收与实录','Verification and evidence'],['acceptance','检查连接和出口','Checking the connection'],['ip-check','IP 多源核对','IP cross-check'],['week','首周观察','First-week checks'],['monitor','本机监控面板','Local dashboard'],['komari','持续监控与提醒','Monitoring and alerts'],['worksheet','验收记录表','Test worksheet'],['cases','RackNerd 与 QQG 实录','RackNerd and QQG'],['community-notes','社区经验','Community lessons'],['x-reading-list','45 条阅读清单','45 field reports'],['glossary','VPS 小词典','VPS Glossary']]
]
export const pages=groups.flatMap(g=>g.slice(1))
export const origin='https://zhangshixing0.github.io',base='/vps-field-guide/'
export const repo='https://github.com/ZhangShixing0/vps-field-guide'
