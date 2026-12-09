<script setup>
import {useData,withBase} from 'vitepress'
const {lang}=useData(),t=(a,b)=>lang.value==='en'?b:a
const url=id=>withBase(t('/','/en/')+id+'.html')
const questions=[['field','公钥写进去了，怎么还要密码？','Why does SSH still ask for a password?','SSH'],['diagnose','只有 Hysteria 2 一直超时','Only Hysteria 2 times out','UDP'],['global-ip-leak','开了全局，为什么还能看到本地 IP？','Why is my local IP visible in Global mode?', 'IP']]
</script>
<template><main class="atlas">
<section class="hero"><div><small>{{t('VPS 实地手册　 /　 新手篇','VPS FIELD GUIDE　 /　 GETTING STARTED')}}</small>
<h1>{{t('搭好第一台 VPS','Set up your first VPS.')}}<br>{{t('看懂每一次连接','Trace each connection.')}}</h1>
<p>{{t('从第一次登录，到确认流量从哪里出去。跟着 RackNerd 和 QQG 的实测记录，一步步检查自己的服务器。','From your first SSH login to checking where traffic exits, follow real tests on RackNerd and QQG and repeat them on your own server.')}}</p>
<div class="actions"><a :href="url('beginner-walkthrough')">{{t('新机从这里开始','Start the guide')}}　→</a><a :href="url('diagnose')">{{t('我遇到了故障','Troubleshoot')}}　→</a></div></div>
<img class="coast" :src="withBase('/coast.webp')" width="1536" height="1024" alt=""></section>
<section class="cols"><div><h2>{{t('你卡在哪一步？','Where are you stuck?')}}</h2>
<a class="question" v-for="[id,a,b,k] in questions" :key="id" :href="url(id)+(k==='UDP'?'#udp':'')">{{t(a,b)}}<em>{{k}}</em>→</a></div>
<div class="story"><div class="pose flag"><img :src="withBase('/poses.webp')" alt=""></div><div><small>{{t('实测手记','FIELD NOTES')}}　 /　 QQG</small><h2>{{t('备用能连上，','The backup works.')}}<br>{{t('就算切换成功了吗？','Did traffic switch?')}}</h2><a :href="url('failover-test')">{{t('看主备切换和回切步骤','Test failover and failback')}} →</a></div></div></section>
<section class="shelf"><h2>{{t('随手查阅','Keep handy')}}</h2><a v-for="[id,a,b] in [['faq','常见问题 24 问','24 common questions'],['worksheet','验收记录表','Test worksheet'],['field','SSH 交接与晚高峰测试','SSH and peak hours'],['community-notes','社区经验','Community lessons'],['x-reading-list','45 条阅读清单','45 field reports']]" :key="id" :href="url(id)">{{t(a,b)}} ↗</a></section>
</main></template>
