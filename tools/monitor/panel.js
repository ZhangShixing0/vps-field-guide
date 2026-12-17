'use strict'
const $ = id => document.getElementById(id)
const preview = document.documentElement.dataset.preview === 'true'
const forced = new URLSearchParams(location.search).get('lang')
let en = forced ? forced === 'en' : !navigator.language.startsWith('zh')
const t = (a,b) => en ? b : a
const txt = s => String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const paths = {
 host:'M4 4h16v6H4zM4 14h16v6H4zM7 7h1m-1 10h1',
 net:'M3 18v-4m6 4V9m6 9V6m6 12V3',
 pc:'M3 4h18v12H3zM8 20h8m-4-4v4',
 nodes:'M6 9V6h12v3m-6-3v9M3 9h6v6H3zM15 9h6v6h-6zM9 15h6v6H9z',
 cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 mem:'M2 6h20v11H2zM6 10v3m4-3v3m4-3v3m4-3v3M6 17v2m4-2v2m4-2v2m4-2v2',
 disk:'M3 13 6 4h12l3 9v6H3zM3 13h18M6 16h1m3 0h1',
 down:'m6 9 6 6 6-6', play:'M6 4v16l14-8Z', pause:'M8 5v14M16 5v14',
 chart:'M3 4v16h18M7 15l4-6 4 3 5-7', bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 2 4 0',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',
 gear:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
 refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
 copy:'M8 8h12v13H8zM15 5V3H4v13h1',
}
const icon = (k,cls='') => '<svg aria-hidden="true" class="ico '+cls+'" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const pill = (v,c='good') => '<span class="pill '+c+'">'+txt(v)+'</span>'
const btn = (id,title,ico='',cls='') => '<button type="button" data-action="'+id+'" class="'+cls+'">'+(ico?icon(ico):'')+txt(title)+'</button>'
const title = (k,label,side='') => '<div class="title"><h2>'+icon(k)+txt(label)+'</h2>'+side+'</div>'
const tabs = (id,opts,selected,cls='') => '<div class="tabs '+cls+'">'+opts.map(([i,v])=>'<button type="button" aria-pressed="'+(i===selected)+'" data-action="'+id+'" data-value="'+i+'" title="'+txt(v)+'">'+txt(v)+'</button>').join('')+'</div>'
const stamp = n => new Date(n*1000).toTimeString().slice(0,8)
const carrier = i => t(['联通','电信','移动'][i],['Unicom','Telecom','Mobile'][i])
const role = i => i ? t('备用节点','Backup node') : t('主节点','Primary node')
const med = a => {
  const s=a.filter(v=>v>=0 && v!=null).sort((a,b)=>a-b)
  return s.length ? Math.round((s[(s.length-1)>>1]+s[s.length>>1])/2) : null
}
const ms = v => v==null ? '—' : v<0 ? t('失败','Failed') : (v<1?'&lt;1':Math.round(v))+' ms'
const color = v => v==null?'':v<0?'down':v>=view.warn?'slow':'ok'
const short = v => Number(v.toFixed(1))
let live={}, view={}, demo=preview, area=0, minutes=15, step=0, disconnected=false, popTimer, epoch=0
let secret=''
if (!preview) {
  secret=location.hash.slice(1) || sessionStorage.getItem('session') || ''
  history.replaceState(null,'',location.pathname)
  sessionStorage.setItem('session',secret)
}
function example() {
  const now=Math.floor(Date.now()/1000)
  const local=[214,202,198,178,196,234,228,212,216,205,191,212,240,246,231,219,210,195,202,173,180,189,203,222,242,238,214,198,187,193,180,199,235,249,229,227,209,201,210,225]
  const rows=Array.from({length:60},(_,i)=>({
    at:now-60*(59-i),local: i===32||i===46 ? -1 : local[i%40],
    lanes:[165,218,233,142,169,182].map((v,j)=>i===54&&j===1?358:i===35&&j===2?-1:i===48&&j===4?315:v+Math.round(8*Math.sin(.71*i+j*2))),
    nodes:['match','match']
  }))
  const days={}
  for(let n=2;n>=0;n--)days[new Date((now-86400*n)*1000).toISOString().slice(0,10)]=[[178-n,180],[232+n,240]]
  return {running:true,period:60,warn:300,total:3600,remote:{cpu:8.4,mem:36.2,disk:24.8,ram:1024,size:25,uptime:1498400,load:0.17,rx:43.2,tx:27.8},
    hasSSH:true,areas:['A','B'],configured:Array(6).fill(true),rows,ports:[true,true],last:now,
    days,active:{}, events:[{key:'local',state:'alarm',issue:'down',at:now-5300},{key:'local',state:'clear',issue:'down',at:now-5240}]}
}
let sample=example()
const areaName=i=>demo?[t('陕西','Shaanxi'),t('上海','Shanghai')][i]:view.areas[i]
function toast(v){
  const e=$('settings').open?$('formError'):$('toast')
  e.textContent=v
  clearTimeout(popTimer)
  popTimer=setTimeout(()=>e.textContent='',5000)
}
function empty(k,copy,action=true){
  return '<div class="empty">'+icon(k)+'<p>'+txt(copy)+'</p>'+(action?btn('setup',t('去设置','Set up')):'')+'</div>'
}
function homepage(){
  const item=(k,h,v)=>'<div class="row">'+icon(k)+'<div><b>'+h+'</b><small>'+v+'</small></div></div>'
  return '<div class="hero"><div>'+pill(t('尚未连接','Not connected'),'info')+'<h1>'+t('先测电脑到 VPS 的连接','Start with your own connection')+'</h1><p>'+t('只需要服务器地址和一个已开放的端口。第一次可以先看示例，再跟着 AI 加上三网延迟和节点出口。','Enter a server address and an open port. Preview the dashboard first or use the AI guide to add carrier checks and verify exits.')+'</p><div class="heroBtns">'+btn('setup',live.saved?t('检查上次设置','Review saved settings'):t('连接我的 VPS','Connect my VPS'),'gear','primary')+btn('demo',t('查看示例','View example'))+btn('ai',t('让 AI 带我做','Set up with AI'),'copy','plain')+'</div></div><div class="aside">'+
    item('pc',t('从这台电脑测','From this computer'),t('查看本地连接的延迟和失败次数','See latency and failed TCP connections'))+
    item('host',t('服务器资源和三网延迟','Server and carriers'),t('可选，使用现有 SSH 连接读取','Optional via an existing SSH connection'))+
    item('nodes',t('主备节点的网页出口','Primary and backup exits'),t('可选，每个节点需要独立的代理端口','Optional, one local proxy port per node'))+
    item('lock',t('仅本机访问','Local access only'),t('无需粘贴 SSH 密码、密钥或订阅链接','No SSH password, key or subscription to paste'))+'</div></div>'
}
function speed(v){
  return v>=1024 ? short(v/1024)+'<span>MiB/s</span>' : short(v)+'<span>KiB/s</span>'
}
function serverCard(){
  const r=view.remote, ok=r?.cpu!=null
  const uptime=ok?(r.uptime>=86400?Math.floor(r.uptime/86400)+t(' 天','d'):r.uptime>=3600?Math.floor(r.uptime/3600)+t(' 小时','h'):Math.floor(r.uptime/60)+t(' 分钟',' min')):''
  const status=ok?pill(t('已运行 ','Up ')+uptime):pill(view.hasSSH?t('等待采集','Waiting'):t('未连接','Not linked'),'muted')
  let html=title('host',demo?t('示例 VPS · 洛杉矶','Example VPS · Los Angeles'):view.label,status)
  if(!ok)return html+empty('host',view.hasSSH?(view.last?t('未读取到资源。检查 SSH 别名、主机指纹和服务器上的 Python 3。','No metrics. Check your SSH alias, verified host key and remote Python 3.'):t('正在获取第一组数据…','Collecting the first sample…')):t('添加 SSH 别名，查看 CPU、内存和磁盘。','Add an SSH alias to see CPU, memory and disk.'))
  const meter=(k,name,val,caption,tone)=>'<div class="meter" style="--tone:'+tone+'"><div class="key">'+icon(k)+name+'</div><div><div class="caption"><small>'+caption+'</small></div><div class="track"><i style="width:'+val+'%"></i></div></div><strong>'+val.toFixed(1)+'%</strong></div>'
  const mini=(label,v,cls)=>'<div><small>'+label+'</small><b class="'+cls+'">'+v+'</b></div>'
  return html+'<div class="resources">'+meter('cpu','CPU',r.cpu,t('处理器用量','Processor usage'),'#4ddfba')+
    meter('mem',t('内存','Memory'),r.mem,Math.round(r.ram*r.mem/100)+' / '+r.ram+' MiB','#69b8ff')+
    meter('disk',t('硬盘','Disk'),r.disk,short(r.size*r.disk/100)+' / '+r.size+' GiB','#ffbc74')+'</div>'+
    '<div class="minis">'+mini(t('↑ 上传','↑ Upload'),speed(r.tx),'good')+mini(t('↓ 下载','↓ Download'),speed(r.rx),'info')+mini(t('1 分钟负载','1 min load'),r.load,'')+'</div>'
}
function readings(n,key,lane){
  const count=Math.ceil(n*60/view.period)
  const slots=Array(count).fill(null)
  for(const row of view.rows){
    const offset=Math.round((view.last-row.at)/view.period)
    if(offset>=0&&offset<count)slots[count-1-offset]=key==='local'?row.local:row.lanes[lane]
  }
  return slots
}
function marker(v,i,len,height){
  const tooltip=(view.last?stamp(view.last-(len-i-1)*view.period)+' · ':'')+(v==null?t('缺测','No sample'):ms(v))
  return '<i class="'+(color(v)||'gap')+'" title="'+tooltip+'" '+(height?'style="height:'+height+'%"':'')+'></i>'
}
function routesCard(){
  const areas=view.areas.map((_,i)=>[i,areaName(i)])
  let h=title('net',t('三网延迟','Carrier latency'),areas.length>1?tabs('area',areas,area):'')
  if(!areas.length)return h+empty('net',t('为每个运营商填一个获准测点。探测从 VPS 发起。','Add authorized carrier endpoints. Checks run from the VPS.'))
  h+='<div class="row subbar"><small>VPS → '+txt(areaName(area))+' · TCP</small>'+tabs('time',[15,30,60].map(n=>[n,n+t(' 分钟',' min')]),minutes,'times')+'</div><div class="routeList">'
  for(let i=0;i<3;i++){
    const idx=area*3+i, a=readings(minutes,'lanes',idx), got=a.filter(v=>v!=null), ok=got.filter(v=>v>=0)
    const v=a.at(-1)
    h+='<div><div class="lineName"><b>'+carrier(i)+'</b><span>'+(view.configured[idx]?t('成功 ','OK ')+ok.length+'/'+got.length:t('未设置','Not set'))+'</span><span>'+t('中位 ','Med ')+ms(med(a))+'</span><strong class="'+(v==null?'muted':v<0?'bad':v>=view.warn?'warn':'')+'">'+ms(v)+'</strong></div><div class="tiles">'+a.map((v,j)=>marker(v,j,a.length)).join('')+'</div></div>'
  }
  return h+'</div><div class="legend">'+[['ok',t('成功','OK')],['slow','≥ '+view.warn+' ms'],['down',t('失败','Failed')],['gap',t('缺测','Gap')]].map(([c,s])=>'<span><i class="'+c+'"></i>'+s+'</span>').join('')+'<span>'+t('最新 →','Latest →')+'</span></div>'
}
function localCard(){
  const a=readings(40,'local'), counted=a.filter(v=>v!=null).length, missed=a.filter(v=>v<0).length
  const median=med(a), ceiling=Math.max(1,...a)*1.16
  const val=(v,k,c='')=>'<div class="value '+c+'">'+v+'<span>'+k+'</span></div>'
  return title('pc',t('我的电脑 → VPS','This PC → VPS'),'<small>'+(demo?'':view.bound?t('指定网卡 · ','Bound · '):t('系统路径 · ','System · '))+t('近 40 分钟','Last 40 min')+'</small>')+
    '<div class="nums">'+val(median??'—',t('ms 中位延迟','ms median'))+val(counted?short(missed*100/counted)+'%':'—',t('建连失败','TCP failures'),missed?'warn':'')+'</div>'+
    '<div><div class="bars">'+a.map((v,i)=>marker(v,i,a.length,v==null?4:v<0?100:Math.max(5,v/ceiling*100))).join('')+'</div>'+
    '<div class="signal"><span>'+t('成功 ','OK ')+(counted-missed)+' / '+counted+' · '+t('失败 ','Failed ')+missed+'</span><span>'+t('每 '+view.period/60+' 分钟一次','Every '+view.period/60+' min')+'</span></div></div>'
}
function nodeState(s){
  return ({match:[t('出口一致','Verified'),'good'],seen:[t('未设预期','No reference'),'info'],partial:[t('仅一站回应','One reply'),'warn'],mismatch:[t('出口不符','Mismatch'),'bad'],conflict:[t('两站不一致','Conflicting'),'warn'],down:[t('未能核对','No reply'),'bad']})[s]
}
function nodesCard(){
  let h=title('nodes',t('节点与出口','Node exits'),'<small>'+t('双站 HTTPS 核对','Two HTTPS checks')+'</small>')
  if(!view.ports.some(Boolean))return h+empty('nodes',t('填写本地代理端口，核对网页实际看到的出口。','Set local proxy ports to check the IP websites see.'))
  for(let i=0;i<2;i++){
    const s=view.rows.at(-1)?.nodes[i]
    const info=nodeState(s)||[view.ports[i]?t('等待检测','Waiting'):t('未设置','Not set'),'muted']
    const sub=({match:t('两站均符合预期','Both match the expected IP'),seen:t('两站一致，未验证归属','Both agree. IP not verified.'),conflict:t('检查分流与地址族','Check routing and IP family'),down:t('检查端口或检测站','Check ports and sites'),partial:t('稍后再核对','Check again later'),mismatch:t('请检查当前所选线路','Check the selected route')})[s]
    h+='<div class="node"><div class="role">'+(i?t('备','B'):t('主','P'))+'</div><div><h3>'+role(i)+'</h3><small>'+(sub||t('独立代理端口','Separate proxy port'))+'</small></div>'+pill(...info)+'</div>'
  }
  return h
}
function drawer(id,ico,heading,caption,body){
  return '<details id="'+id+'"><summary>'+icon(ico)+txt(heading)+'<span>'+txt(caption)+'</span>'+icon('down','chevron')+'</summary><div class="detail">'+body+'</div></details>'
}
function historyRows(){
  const rate=([a,b])=>b?a+' / '+b+' · '+short(a/b*100)+'%':'—'
  return '<div class="day sub"><span>'+t('本机日期','Local date')+'</span><span>14:00 – 17:00</span><span>19:00 – 23:00</span></div>'+
    Object.entries(view.days).reverse().map(([day,r])=>'<div class="day"><span>'+day+'</span><span>'+rate(r[0])+'</span><span>'+rate(r[1])+'</span></div>').join('')+
    '<div class="tip">'+t('本机 TCP 成功次数 / 实测次数。休眠和暂停不算失败。仅保留本次运行最近 7 天，退出后清空。','Successful / attempted local TCP connections. Sleep and pauses are excluded. The last seven days stay in memory until you quit.')+'</div>'
}
function alertName(k){
  const names={local:t('电脑到 VPS','PC to VPS'),remote:t('服务器采集','Server data'),cpu:'CPU',mem:t('内存','Memory'),disk:t('硬盘','Disk'),node0:role(0),node1:role(1)}
  if(k.startsWith('line'))return txt(areaName(Math.floor(+k.slice(4)/3)))+' · '+carrier(+k.slice(4)%3)
  return names[k]
}
function issue(s){
  return ({slow:t('延迟较高','High latency'),high:t('用量 ≥ 90%','Usage ≥ 90%'),missing:t('数据缺失','Missing data'), down:t('连接失败','Check failed')})[s]||nodeState(s)?.[0]||'—'
}
function alerts(){
  const active=Object.entries(view.active).map(([k,v])=>'<p class="warn">'+alertName(k)+' · '+issue(v)+'</p>').join('')
  return active+'<div class="tip">'+t('连续 3 轮出现同一异常时提醒。延迟门槛 '+view.warn+' ms，资源门槛 90%。两站均与预期出口不符立即提醒。恢复只提醒一次。','Alert after 3 consecutive failures of the same kind. Latency threshold '+view.warn+' ms, resources 90%. Two matching replies that differ from the expected exit trigger an immediate alert. Recovery is reported once.')+'</div>'+
    (view.events.length?[...view.events].reverse().map(e=>'<div class="event"><small>'+new Date(e.at*1000).toLocaleDateString(en?'en-US':'zh-CN',{month:'numeric',day:'numeric'})+' '+stamp(e.at)+'</small><span>'+alertName(e.key)+' · '+issue(e.issue)+'</span><span class="'+(e.state==='clear'?'good':'warn')+'">'+(e.state==='clear'?t('已恢复','Recovered'):t('发生异常','Alert'))+'</span></div>').join(''):'<p class="sub">'+t('暂无提醒记录','No events yet')+'</p>')+
    '<div class="row"><small>'+t('最近 30 条 · ','Last 30 · ')+(view.notify?t('已请求 Windows 提醒','Windows notifications enabled'):t('仅面板提醒','Dashboard alerts only'))+'</small>'+(view.windows&&!demo?btn('test',t('试发提醒','Test alert'),'bell'):'')+'</div>'
}
function draw(){
  const focus=document.activeElement, restore=focus?.dataset.action, value=focus?.dataset.value
  view=demo?sample:live
  document.documentElement.lang=en?'en':'zh-CN'
  document.title=t('私人监控','Private dashboard')+' · Field Monitor'
  $('subtitle').textContent=t('私人监控','Private dashboard')
  const lang=btn('lang',en?'中文':'EN','globe')
  $('tools').innerHTML=(demo?pill(t('演示数据','Demo data'),'info'):'')+
    (view.last?'<span class="sub">'+t('更新于 ','Updated ')+stamp(view.last)+'</span>':'')+lang+
    (demo?(preview?btn('ai',t('用 AI 搭建','Set up with AI'),'copy'):btn('back',t('退出示例','Leave demo'),'down')):
     (live.label?btn(live.running?'pause':'resume',live.running?t('暂停','Pause'):t('继续','Resume'),live.running?'pause':'play'):'')+
     (live.label?btn('refresh',t('刷新','Refresh'),'refresh'):'')+btn('setup',t('设置','Settings'),'gear'))
  const notice=$('notice')
  notice.textContent=''
  if(!demo){
    if(disconnected)notice.textContent=t('本机采集器已断开。当前显示上次读数。请回到启动窗口，按回车重新打开。','Collector disconnected. Showing last readings. Press Enter in the launcher to reopen.')
    else if(view.running&&(view.failed||view.stale))notice.textContent=t('数据未更新。请检查电脑和采集窗口，以下为上次结果。','Data is stale. Check the collector and computer. Last results shown.')
    else if(view.label&&!view.running)notice.textContent=t('采集已暂停。以下为上次结果。','Paused. Last results shown.')
    else if(view.label&&!view.last)notice.textContent=t('正在进行第一轮检测，最多需要约 20 秒。','Running the first checks. Allow about 20 seconds.')
    else if(view.bound&&view.rows?.at(-1)?.local===null)notice.textContent=t('本机网卡地址不可用，本轮缺测。请在设置中核对 Wi-Fi 或以太网的 IPv4。','Adapter address unavailable. Local check skipped. Check the Wi-Fi or Ethernet IPv4 in Settings.')
    else if(view.active&&Object.keys(view.active).length)notice.textContent=t('有未恢复的提醒，展开下方「提醒与记录」查看详情。','There are active alerts. Open Alerts and history below.')
  }
  const opened=[...document.querySelectorAll('details[open]')].map(d=>d.id)
  const panel=$('dashboard')
  if(!view.label&&!demo)panel.innerHTML=homepage()
  else{
    const count=Object.keys(view.active).length
    panel.innerHTML='<div class="board">'+[serverCard,routesCard,localCard,nodesCard].map((f,i)=>'<section class="card '+(i===0?'srv':'')+'">'+f()+'</section>').join('')+'</div>'+
      drawer('history','chart',t('下午与晚高峰','Afternoon and evening'),t('本机测线记录','Local connection history'),historyRows())+
      drawer('alerts','bell',t('提醒与记录','Alerts and history'),t(count+' 条待处理',count+' active'),alerts())
    for(const d of panel.querySelectorAll('details')){d.className='drawer'; d.open=opened.includes(d.id)}
  }
  $('foot').innerHTML='<span class="pack">'+icon('lock')+(demo?t('示例预览 · 未发起检测','Example only · no probes'):t('仅本机访问 · 关闭启动窗口后停止','Local only · close the launcher to stop'))+'</span><span>'+(view.last?t('已采集 '+view.total+' 轮 · ',view.total+' rounds · '):'')+'VPS Field Guide 5.0</span>'
  if(restore&&!$('settings').open)Array.from(document.querySelectorAll('[data-action]')).find(e=>e.dataset.action===restore&&e.dataset.value===value)?.focus({preventScroll:true})
}
const problems={
 allowed:['请确认已获得检测许可。','Confirm permission to run the checks.'],
 source:['请填写本机网卡的 IPv4 地址，或留空。','Enter the local adapter IPv4 or leave it blank.'],
 target:['请填有效的 IPv4 地址和开放端口，例如 192.0.2.1@443。','Use a valid IPv4 address and open port, e.g. 192.0.2.1@443.'],
 alias:['请先填入已验证的 SSH 别名，以字母开头，不要粘贴命令。','Enter an existing verified SSH alias starting with a letter, not a command.'],
 duplicate:['请使用不同的测点或分别固定到主备节点的两个本机端口。','Use distinct targets and distinct proxy ports pinned to each node.'],
 port:['端口应为 1 到 65535 的数字。预期出口必须配有端口。','Use ports from 1 to 65535. An expected IP needs a port.'],
 expected:['预期出口需要填写完整的 IPv4 或 IPv6。','Enter a valid IPv4 or IPv6 exit address.'],
 label:['请缩短名称，移除尖括号和换行。','Shorten the name and remove angle brackets or line breaks.'],
 save:['无法保存设置，请检查本机文件权限。','Cannot save settings. Check local file permissions.'],
 cooldown:['请等待 10 秒再试。','Wait 10 seconds before testing again.']
}
async function api(path,body={}){
  const response=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Session':secret},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(6000)})
  const result=await response.json()
  if(!response.ok)throw Error(result?.error||'session')
  return result
}
async function refresh(action='state',params={}){
  if(preview)return
  const n=++epoch
  try {
    const data=await api(action,params)
    if(n!==epoch)return
    const changed=disconnected||JSON.stringify(data)!==JSON.stringify(live)
    live=data;disconnected=false
    if(changed||action!=='state')draw()
  }catch(e){
    if(action!=='state')throw e
    disconnected=true
    draw()
  }
}
function promptText(){
  return t('请带我使用 VPS Field Guide 5.0 的 Field Monitor。先读我下载包内的 README.md，再参考以下项目和 docs/komari.md。','Walk me through Field Monitor in VPS Field Guide 5.0. Start with the downloaded README.md, then read the repository and docs/komari.en.md.')+
    '\nhttps://github.com/ZhangShixing0/vps-field-guide\n\n'+
    t('一次只带我做一步。先问我的电脑系统，下载到独立目录，打开示例。让我在本机填写自己的 IPv4 和开放端口，先确认本机 TCP 成功。延迟低得异常时先核对虚拟网卡，询问我是否要指定本机网卡对照。再按需使用已验证的非 root SSH 别名读取资源。只用我获准使用的三网测点，缺少的留空。核对两个本地代理端口是否分别固定到主备节点，再经它们向 ipify 和 Cloudflare 核对预期出口。先说明请求去向和频率，等我确认。用隔离的本地测试验证失败、去重和恢复。不要接触现有面板、服务、防火墙或索取密码、私钥、令牌与订阅。最后给出已通过、未测项和关闭方法。',
      'One step at a time. Ask my OS, extract separately and open the example. I will enter my own IPv4 and open port locally. Verify local TCP. If unusually fast, check for virtual adapters and ask before binding the local test. Then add optional read-only metrics through a verified, unprivileged SSH alias. Use only approved carrier endpoints. Leave missing ones blank. Confirm separate loopback proxy ports pinned to each node before querying ipify and Cloudflare. Explain destinations and intervals and wait for approval. Test failure, deduplication and recovery in isolation. Leave existing services, dashboards and firewalls alone. Never ask for passwords, keys, tokens or subscriptions. List passed and untested checks and how to stop.')
}
function field(id,name,placeholder,v='',full=false){
  return '<label class="'+(full?'wide':'')+'"><span>'+txt(name)+'</span><input autocomplete="off" maxlength="64" spellcheck="false" id="'+id+'" placeholder="'+txt(placeholder)+'" value="'+txt(v)+'"></label>'
}
const check=(id,label,checked)=>'<label class="check"><input type="checkbox" id="'+id+'" '+(checked?'checked':'')+'><span>'+txt(label)+'</span></label>'
function showStep(i){
  step=i
  $('formError').textContent=''
  $('steps').innerHTML=[t('1 · 本机测线','1 · Local'),t('2 · 三网延迟','2 · Carriers'),t('3 · 出口与提醒','3 · Exits')].map((s,j)=>'<button type="button" data-action="step" data-value="'+j+'" aria-pressed="'+(j===i)+'">'+s+'</button>').join('')
  document.querySelectorAll('.stage').forEach((el,n)=>el.hidden=n!==i)
  $('actions').innerHTML=(step>0?btn('prev',t('上一步','Back')):btn('ai',t('让 AI 教我','Ask AI'),'copy','plain'))+
    '<div class="toolbar">'+(step<2?btn('next',t('下一步','Next')):'')+btn('start',t('开始监测','Start checks'),'play','primary')+'</div>'
  $('settings').scrollTop=0
}
async function setup(){
  if(preview)return ai()
  const cfg=await api('settings')
  const option=(id,name,opts,sel)=>'<label><span>'+name+'</span><select id="'+id+'">'+opts.map(([k,v])=>'<option value="'+k+'" '+(k===sel?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
  $('wizardTitle').textContent=t('连接你的 VPS','Connect your VPS')
  $('settings').querySelector('.icon').setAttribute('aria-label',t('关闭','Close'))
  $('fields').innerHTML='<div class="stage"><div class="tip">'+t('填入你的 VPS 地址和开放端口，即可测出这台电脑到服务器的延迟。三网和出口可以以后再加。','Enter your VPS address and open port to measure latency from this computer. Add carriers and exits later.')+'</div><div class="fields">'+
    field('target',t('服务器 IPv4 @ 已开放的 TCP 端口','Server IPv4 @ open TCP port'),'192.0.2.1@443',cfg.target,true)+
    '</div><details id="resourceOptions"'+(cfg.alias?' open':'')+'><summary>'+t('读取服务器资源和三网延迟','Read server resources and carrier latency')+'</summary><div class="fields">'+
    field('alias',t('已验证的 SSH 别名（可选）','Verified SSH alias (optional)'),'my-vps',cfg.alias)+
    '<small class="wide">'+t('只有填写别名后才会用现有 SSH 密钥连接 Linux，读取资源并运行三网检查。无需输入密码或密钥。','An alias enables Linux metrics and carrier checks over existing key-based SSH. Never enter passwords or keys.')+'</small>'+
    '</div></details><details id="alertOptions"'+(cfg.label || cfg.period && cfg.period!==60 || cfg.warn && cfg.warn!==300?' open':'')+'><summary>'+t('显示名称、采集频率与延迟提醒','Label, frequency and latency alerts')+'</summary><div class="fields">'+
    field('label',t('面板标题（可选）','Panel title (optional)'),t('我的 VPS','My VPS'),cfg.label,true)+
    option('period',t('采集间隔','Interval'),[[60,t('每分钟','Every minute')],[300,t('每 5 分钟','Every 5 minutes')]],cfg.period||60)+
    option('warn',t('延迟提醒门槛','Latency threshold'),[150,300,500,800].map(n=>[n,n+' ms']),cfg.warn||300)+'</div></details>'+
    '<details id="sourceOptions"'+(cfg.source?' open':'')+'><summary>'+t('延迟低得不合理？指定本机网卡（可选）','Unexpectedly low latency? Choose an adapter (optional)')+'</summary><div class="fields">'+
    field('source',t('电脑 Wi-Fi 或以太网的 IPv4 地址','IPv4 of this PC’s Wi-Fi or Ethernet adapter'),t('留空使用系统默认路径','Leave blank for system routing'),cfg.source,true)+
    '<small class="wide">'+t('虚拟网卡可能提前回应。Windows 可用 ipconfig 查看当前网卡。仅本机测线绑定此地址，可能从该网卡直接连接 VPS。请确认后使用。','A virtual adapter can answer early. On Windows, use ipconfig to find your adapter. Only the PC test binds to this address. It may reach the VPS directly.')+'</small></div></details></div>'+
    '<div class="stage"><div class="tip">'+t('可选。从 VPS 到测点，每个地址只连一次 TCP。使用你获准的运营商 IPv4@端口，不确定就留空。需先设置 SSH 别名。','Optional. One TCP connection per endpoint from the VPS. Use only authorized carrier IPv4@port pairs. Leave unknowns empty. Requires your SSH alias.')+'</div><div class="fields">'+
    [0,1].map(j=>'<div class="fields" style="display:flex;flex-direction:column">'+field('area'+j,t('地区 ','Region ')+(j?'B':'A'),t('可选','Optional'),cfg.areas?.[j]?.name)+
      [0,1,2].map(i=>field('lane'+j+i,carrier(i),'IPv4@443',cfg.areas?.[j]?.targets[i])).join('')+'</div>').join('')+'</div></div>'+
    '<div class="stage"><div class="tip">'+t('只填已分别固定到节点的本机 HTTP 或 mixed 端口。每轮经各端口访问 ipify 和 Cloudflare，两站都会看到出口。共用一个自动切换端口时只填一行。','Only use local HTTP or mixed ports pinned to specific nodes. Each round contacts ipify and Cloudflare, which see the exit IP. Enter a shared automatic port only once.')+'</div><div class="fields">'+
    [0,1].map(i=>field('port'+i,role(i)+t('端口',' port'),t('本机端口','Local port'),cfg.nodes?.[i]?.port)+field('expected'+i,t('预期出口（可选）','Expected IP (optional)'),'IPv4 / IPv6',cfg.nodes?.[i]?.expected)).join('')+'</div>'+
    (live.windows?check('notify',t('同时发送 Windows 本机提醒','Also request Windows notifications'),cfg.notify):'')+
    '<small>'+t('不填预期出口只能判断两站是否一致。提醒记录仅在本次运行内保留。','Without an expected IP, only agreement can be checked. Events last for this session.')+'</small></div>'
  $('consent').innerHTML=check('remember',t('记住地址和端口（仅保存在本机用户目录，明文）','Remember addresses and ports in my local user folder (plain text)'),cfg.remember)+
    check('allowed',t('我已获准测试这些目标，同意按所选间隔连接。','I have permission to test these targets at this interval.'),false)+
    (live.label?'<small>'+t('重新开始将清空本次曲线和记录。','Starting again clears current history.')+'</small>':'')+
    ((live.label||live.saved)?btn('forget',t('停止并清除设置','Stop and forget'),'','plain danger'):'')
  showStep(0)
  if(!$('settings').open)$('settings').showModal()
}
function ai(){
  if($('settings').open){
    const text=promptText()
    navigator.clipboard?.writeText(text).then(()=>toast(t('已复制通用指令，未包含表单内容。','Copied generic instructions without your entries.'))).catch(()=>window.prompt(t('请手动复制','Copy manually'),text))
    if(!navigator.clipboard)window.prompt(t('请手动复制','Copy manually'),text)
    return
  }
  $('wizardTitle').textContent=t('把这段话发给 AI','Send this to your AI')
  $('steps').innerHTML=$('formError').innerHTML=$('consent').innerHTML=''
  $('fields').innerHTML='<div class="tip">'+t('只复制通用步骤，里面没有你的监控信息。','Only the setup steps are copied. Your settings stay private.')+'</div><textarea readonly id="aiText"></textarea>'
  $('aiText').value=promptText()
  $('actions').innerHTML=btn('close',t('关闭','Close'))+btn('copy',t('复制指令','Copy prompt'),'copy','primary')
  if(!$('settings').open)$('settings').showModal()
}
const read=id=>$(id).value.trim()
async function start(){
  const data={target:read('target'),source:read('source'),alias:read('alias'), label:read('label'),period:+read('period'),warn:+read('warn'),
    lang:en?'en':'zh',remember:$('remember').checked,allowed:$('allowed').checked,notify:!!$('notify')?.checked,
    areas:[0,1].map(j=>({name:read('area'+j),targets:[0,1,2].map(i=>read('lane'+j+i))})),
    nodes:[0,1].map(i=>({port:read('port'+i),expected:read('expected'+i)}))}
  if(!data.allowed)throw Error('allowed')
  if(!data.target){showStep(0);$('target').focus();throw Error('target')}
  if(data.areas.some(a=>a.targets.some(Boolean))&&!data.alias){showStep(0);$('resourceOptions').open=true;$('alias').focus();throw Error('alias')}
  if(live.label&&!confirm(t('开始新一轮并清空当前记录？','Start a new session and clear current readings?')))return
  area=0
  try { await refresh('start',data) }
  catch(e){
    if(e.message==='alias'){showStep(0);$('resourceOptions').open=true;$('alias').focus()}
    if(e.message==='label'){showStep(0);$('alertOptions').open=true;$('label').focus()}
    if(e.message==='source'){showStep(0);$('sourceOptions').open=true;$('source').focus()}
    throw e
  }
  $('settings').close()
}
document.addEventListener('click',async ev=>{
  const button=ev.target.closest('button[data-action]')
  if(!button||button.disabled)return
  const a=button.dataset.action, v=Number(button.dataset.value)
  if(a==='start')button.disabled=true
  try{
    if(a==='lang'){en=!en;draw()}
    if(a==='setup')await setup()
    if(a==='close')$('settings').close()
    if(a==='demo'){demo=true;area=0;draw()}
    if(a==='back'){demo=false;area=0;draw()}
    if(a==='ai')ai()
    if(a==='copy'){
      try{await navigator.clipboard.writeText($('aiText').value);button.textContent=t('已复制','Copied')}
      catch{$('aiText').select();toast(t('请手动复制选中的内容。','Copy the selected text.'))}
    }
    if(a==='time'){minutes=v;draw()}
    if(a==='area'){area=v;draw()}
    if(a==='step')showStep(v)
    if(a==='next'||a==='prev')showStep(step+(a==='next'?1:-1))
    if(a==='start')await start()
    if(a==='refresh'){await refresh();if(!disconnected)toast(t('已读取最新数据。刷新不会追加探测。','Latest readings loaded. Refresh does not trigger extra probes.'))}
    if(a==='pause'||a==='resume')await refresh(a)
    if(a==='forget'&&confirm(t('停止监控并清除本机保存的设置和本次记录？','Stop checks and clear saved settings and current history?'))){
      await refresh('forget');$('settings').close()
    }
    if(a==='test'){
      const r=await api('test',{lang:en?'en':'zh'})
      toast(r.sent?t('已请求测试提醒，请确认系统是否显示。','Test requested. Check Windows notifications.'):t('未能请求提醒。','Could not request a notification.'))
    }
  }catch(err){
    if(a==='start')button.disabled=false
    toast(problems[err.message]?.[en?1:0]||t('请检查输入或从启动窗口重新进入面板。','Check the fields or reopen the dashboard from the launcher.'))
  }
})
$('wizard').onsubmit=e=>e.preventDefault()
$('settings').onclose=()=>{$('fields').replaceChildren();$('consent').replaceChildren()}
draw()
if(!preview){
  refresh()
  setInterval(()=>{if(!document.hidden&&!$('settings').open&&!demo)refresh()},5000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!demo&&!$('settings').open)refresh()})
}
