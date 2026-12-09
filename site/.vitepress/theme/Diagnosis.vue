<script setup>
import {ref,nextTick} from 'vue'
import {useData,withBase} from 'vitepress'
const {lang}=useData(),t=(a,b)=>lang.value==='en'?b:a,url=id=>withBase(t('/','/en/')+id+'.html')
const chosen=ref(-1),answer=ref(null)
async function choose(i){chosen.value=i;await nextTick();answer.value.focus()}
const options=[
['没有看到入站包','No packets arrived','核对目标地址、UDP 端口、观测网卡和时间，再查云防火墙。用同一台手机换网重试。零包只能说明这个观测点没看到匹配流量。','Verify the address, UDP port, interface, time window and cloud firewall. Retry on another network with the same phone. Zero packets only describes this observation point.'],
['只有入站，没有回复','Packets arrived without replies','核对服务是否监听对应的 UDP 地址和端口，检查主机防火墙、服务日志和回程路由。','Check the UDP listener and bind address, host firewall, service logs and return route.'],
['能看到双向流量','Traffic flowed both ways','对齐两端日志，核对时间、证书名称和认证。用同一节点打开两个独立网页，区分握手错误和测速目标故障。','Compare timestamps and logs on both ends. Check the certificate name and authentication. Try two independent sites to distinguish handshake errors from a failed probe target.'],
['还没测，先看操作方法','I need to collect evidence','先确认服务器的公网网卡和服务端口。打开下方收包教程，在同一时间窗口内让手机只重试一次，记录方向和时间。原始日志留在本地。','Identify the public interface and service port. Follow the packet guide below and retry once on the phone during the observation window. Record direction and time. Keep raw logs private.']]
</script>
<template><div class="pose inspect"><img :src="withBase('/poses.webp')" alt=""></div><p>{{t('保留能用的连接。先选症状，每次只改变一个条件。','Keep a working connection open. Pick a symptom and change one condition at a time.')}}</p>
<ul><li v-for="[id,a,b] in [['field','SSH 仍要求密码','SSH still requests a password'],['global-ip-leak','网页、DNS 或 WebRTC 显示本地出口','Local IP in web, DNS or WebRTC tests'],['failover-test','备用能连，自动切换却失败','Backup works but failover fails']]" :key="id"><a :href="url(id)">{{t(a,b)}}</a></li></ul>
<h2 id="udp">{{t('只有 Hysteria 2 超时','Only Hysteria 2 times out')}}</h2>
<p>{{t('手机重试的那一分钟，服务器看到了什么？按实际观测选择。本站不会连接你的设备。','What did the server see during the retry? Choose your observation. This page never connects to your devices.')}}</p>
<button v-for="(o,i) in options" class="choice" :key="i" :aria-pressed="chosen===i" @click="choose(i)">{{t(o[0],o[1])}}</button>
<div v-if="chosen>=0" class="answer" tabindex="-1" ref="answer" aria-live="polite"><strong>{{t('下一步','Next check')}}</strong><p>{{t(options[chosen][2],options[chosen][3])}}</p><a :href="url('worksheet')">{{t('记录复测结果','Record the retest')}} →</a></div>
<p><a :href="url('hysteria-timeout')">{{t('收包教程与 QQG 实测','Packet guide and QQG observations')}} →</a></p></template>
