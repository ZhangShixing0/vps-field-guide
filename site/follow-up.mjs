// Only public category names travel into the guidance. No free text or network access.
export function assessExit({ same, first, second }, en) {
  const t = (zh, english) => en ? english : zh
  const labels = ['hosting', 'isp', 'residential', 'other']
  if (same !== 'yes') return same === 'no'
    ? t('先查分流。两个结果对应不同地址，请在同一应用和同一地址族下重测。', 'Check routing first. Retest the same app and address family before comparing labels for different IPs.')
    : t('先在本机核对地址是否完全一致。IPv4 和 IPv6 分开查。', 'Confirm the exact exit privately. Check IPv4 and IPv6 separately.')
  if (![first, second].every(v => labels.includes(v)))
    return t('还缺独立来源。只有地理位置、风险分或 ASN 时，保留“用途未知”。', 'Get a second source. Location, risk score or ASN alone leaves usage unknown.')
  if ([first, second].includes('other'))
    return t('标签无法直接比较。保留原始字段，先确认两个数据库是否提供可比较的分类。','Check the original fields. These labels may describe different things.')
  if (first !== second)
    return t('标签有分歧。记录日期和原始字段，请商家解释实际接入方式、是否独享及可否更换。', 'The labels differ. Note dates and fields. Ask the seller to clarify the access type, exclusivity and exchange terms.')
  if (first === 'hosting')
    return t('两处都标为机房。若合同承诺家庭宽带，退款期内先留证，再要求核实或更换。', 'Both label the address as hosting. Save evidence before the refund deadline and ask for verification or an exchange if the contract promises home broadband.')
  if (first === 'residential')
    return t('两处都标为住宅。仅表示分类一致，仍需核对家庭接入、代理方式与独享条款。', 'Both label the address residential. Confirm last-mile access, proxy delivery and exclusivity separately.')
  return t('两处均标为 ISP。静态 ISP 地址也可能由机房交付，请核实合同里的接入类型。', 'Both say ISP. A static ISP address may be delivered from a data center. Confirm the contracted access type.')
}

export function monitorPlan(mode, en) {
  const t = (zh, english) => en ? english : zh
  const goal = {
    panel: t('请陪我搭建 Field Monitor 4.1。先读 tools/monitor/README.md，询问电脑系统，解压到独立目录，先看示例。我在本机填写获准的 IPv4 和开放端口，先验证本机 TCP。延迟异常低时先检查虚拟网卡，询问我是否想指定网卡对照。确认后再用已有的非 root SSH 别名采集资源，逐个添加有权限的运营商测点。先解释流量和数据去向，核对两个固定到不同节点的 127.0.0.1 代理端口，再通过它们向 ipify 与 Cloudflare 检查出口。缺项留空，不改现有面板或客户端。用独立测试确认提醒、去重、恢复和停止方法。', 'Help me set up Field Monitor 4.1. Read tools/monitor/README.md, ask my OS, extract separately and show the example. I will enter my authorized IPv4 and port locally. Verify local TCP first. If latency looks too low, check for virtual adapters and ask before binding a local address. With approval, use an existing unprivileged SSH alias for metrics and add approved carrier endpoints individually. Explain traffic and data destinations. Verify distinct 127.0.0.1 ports pinned to each node before checking exits through them with ipify and Cloudflare. Leave unknowns blank and existing panels and clients alone. Test alerts, deduplication and recovery in isolation and show how to stop.'),
    home: t('只想知道家里晚上卡不卡。先用首周观察，不安装服务。分开统计电脑缺测、TCP 失败和实际应用，确认期限后自动停测。', 'I want to check evening stalls at home. Start with first-week checks, without installing services. Separate gaps, TCP failures and app behavior. Stop at the agreed deadline.'),
    host: t('一台 VPS，想在电脑关机时看资源历史。检查现有监控、空闲资源和磁盘保留期。评估同机私有 Komari 面板，并解释整机离线时的告警盲区。', 'One VPS needs resource history while my computer is off. Review existing monitoring, headroom and retention. Assess a private colocated Komari panel and its outage blind spot.'),
    fleet: t('我需要多台机器或整机离线告警。先检查是否有独立观察点，再设计一个私有面板。每台主机使用独立凭据，分别测试告警和恢复。', 'I need multi-host monitoring or independent outage alerts. Evaluate an independent observer before planning a private dashboard. Use separate credentials per host and verify both alerts and recovery.'),
  }
  const requested = Object.hasOwn(goal,mode) ? goal[mode] : goal.home
  return [
    t('请先读这个仓库的 AI-START-HERE.md 和长期监控章节。','Read AI-START-HERE.md and the monitoring chapter in this repository.'),
    'https://github.com/ZhangShixing0/vps-field-guide',
    requested,
    t('先只读评估，一次问一件事。说明流量、频率、告警条件、备份和撤销方法，等我确认后再执行。不要索取密码或令牌，不要开放公网面板或中断业务。', 'Start read-only. Ask one question at a time. Explain bandwidth, interval, alert thresholds, backups and rollback. Wait for approval. Do not request secrets, expose the panel or interrupt services.'),
  ].join('\n\n')
}
