<script setup>
import { useData, withBase } from 'vitepress'
const { lang } = useData(),
  t = (a, b) => (lang.value === 'en' ? b : a)
const url = (id) => withBase(t('/', '/en/') + id + '.html')
const questions = [
  ['field', '公钥写进去了，怎么还要密码？', 'Why does SSH still ask for a password?', 'SSH'],
  ['diagnose', '只有 Hysteria 2 一直超时', 'Only Hysteria 2 times out', 'UDP'],
  [
    'global-ip-leak',
    '开了全局，为什么还能看到本地 IP？',
    'Why is my local IP visible in Global mode?',
    'IP',
  ],
]
</script>
<template>
  <main class="atlas">
    <section class="hero">
      <div>
        <small>{{ t('VPS 实地手册　 /　 2.1', 'VPS FIELD GUIDE　 /　 2.1') }}</small>
        <h1>
          {{ t('搭好第一台 VPS', 'Set up your first VPS.') }}<br />{{
            t('看懂每一次连接', 'Trace each connection.')
          }}
        </h1>
        <p>
          {{
            t(
              '还在选机？先测下午和晚高峰。已经买好？按设备和网络选一条路线，跟着做或交给 AI，最后带走验收报告。',
              'Compare providers at peak hours, choose a route for your devices and verify the result. Follow the steps yourself or take your plan to an AI assistant.',
            )
          }}
        </p>
        <div class="actions">
          <a :href="url('buy')">{{ t('还没买，帮我选', 'Help me choose') }} →</a>
          <a :href="url('plan')">{{ t('选我的搭建路线', 'Plan my setup') }}　→</a
          ><a :href="url('diagnose')">{{ t('我遇到了故障', 'Troubleshoot') }}　→</a>
        </div>
        <div class="launch">
          <a :href="url('measure')">{{ t('定时测线', 'Schedule probes') }} ↗</a
          ><a :href="url('assistant')">{{ t('AI 部署 Skill', 'AI skill') }} ↗</a
          ><a :href="url('report')">{{ t('生成验收报告', 'Build a report') }} ↗</a>
        </div>
      </div>
      <img class="coast" :src="withBase('/coast.webp')" width="1536" height="1024" alt="" />
    </section>
    <section class="cols">
      <div>
        <h2>{{ t('你卡在哪一步？', 'Where are you stuck?') }}</h2>
        <a
          class="question"
          v-for="[id, a, b, k] in questions"
          :key="id"
          :href="url(id) + (k === 'UDP' ? '#udp' : '')"
          >{{ t(a, b) }}<em>{{ k }}</em
          >→</a
        >
      </div>
      <div class="story">
        <div class="pose flag"><img :src="withBase('/poses.webp')" alt="" /></div>
        <div>
          <small>{{ t('实测手记', 'FIELD NOTES') }}　 /　 QQG</small>
          <h2>
            {{ t('备用能连上，', 'The backup works.') }}<br />{{
              t('就算切换成功了吗？', 'Did traffic switch?')
            }}
          </h2>
          <a :href="url('failover-test')"
            >{{ t('看主备切换和回切步骤', 'Test failover and failback') }} →</a
          >
        </div>
      </div>
    </section>
    <section class="shelf">
      <h2>{{ t('随手查阅', 'Keep handy') }}</h2>
      <a
        v-for="[id, a, b] in [
          ['beginner-walkthrough', '完整新手教程', 'Full walkthrough'],
          ['faq', '常见问题 24 问', '24 common questions'],
          ['worksheet', '验收记录表', 'Test worksheet'],
          ['field', 'SSH 交接与晚高峰测试', 'SSH and peak hours'],
          ['community-notes', '社区经验', 'Community lessons'],
          ['x-reading-list', '45 条阅读清单', '45 field reports'],
        ]"
        :key="id"
        :href="url(id)"
        >{{ t(a, b) }} ↗</a
      >
    </section>
  </main>
</template>
