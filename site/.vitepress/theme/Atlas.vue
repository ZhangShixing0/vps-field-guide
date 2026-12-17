<script setup>
import { computed, onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import { useData, withBase } from 'vitepress'
import { start, guideId } from '../../start.mjs'
import { link } from '../../coach.mjs'
import RelayScene from './RelayScene.vue'
import RouteIcon from './RouteIcon.vue'
import { night } from './ReadingMode.vue'
import zhPanel from '../../../docs/figures/monitor.png'
import enPanel from '../../../docs/figures/monitor.en.png'

const { lang } = useData()
const en = computed(() => lang.value === 'en')
const t = (zh, english) => (en.value ? english : zh)
function url(target) {
  const [id, query] = target.split('?')
  return withBase('/' + link(id, en.value)) + (query ? '?' + query : '')
}

const scenes = [
  {
    id: 'buy', label: ['还在选机', 'Shopping for a VPS'],
    icon: 'M4 5h16v6H4zM4 14h16v6H4zM7 8h2m-2 9h2',
    questions: [
      ['buy', '平时只上网、用 AI，买什么配置就够了？', 'What specs do I need for browsing and AI tools?', '选购建议', 'Buying guide'],
      ['measure?scope=buy', '还没付款，怎么知道晚上会不会卡？', 'Can I test evening speeds before paying?', '买前测线', 'Pre-sale tests'],
      ['buy#needs', '首年便宜，为什么用两年反而更贵？', 'Why can a cheaper first year cost more over two years?', '对比总价', 'Compare costs'],
      ['buy#before-paying', '商家不给测试地址，下单前还要问什么？', 'No test address? What should I ask before I buy?', '退款与试用', 'Refund terms'],
    ],
  },
  {
    id: 'new', label: ['刚买好', 'Just bought one'],
    icon: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7m-9 4v10M7.5 5l9 4',
    questions: [
      ['unbox', '拿到服务器后，第一次从哪里登录？', 'Where do I sign in for the first time?', '控制台与 SSH', 'Console and SSH'],
      ['measure?scope=host', '怎么在退款到期前测一下这台新机？', 'Can I check the actual VPS before the refund deadline?', '实机复测', 'Test the VPS'],
      ['plan?stage=new', '先连手机还是电脑，该选哪种搭法？', 'Which setup works for my phone or computer?', '选择方案', 'Choose a setup'],
      ['assistant?stage=new', '我不会写命令，怎么让 AI 带我搭？', 'Can AI guide me through the commands?', 'AI 部署', 'AI setup'],
    ],
  },
  {
    id: 'peak', label: ['一到晚上就变慢', 'Slow in the evening'],
    icon: 'M20.5 14.2A9 9 0 0 1 9.8 3.5 9 9 0 1 0 20.5 14.2ZM17 3v6m-3-3h6',
    questions: [
      ['evening-slow', '怎么分清是家里的 Wi-Fi 慢，还是 VPS 线路慢？', 'Is it my Wi-Fi or the route to my VPS?', '一步步排查', 'Find the cause'],
      ['measure?scope=host', '白天很快，怎么和晚上做一次对比？', 'How can I compare daytime and evening performance?', '定时测线', 'Schedule tests'],
      ['week', '偶尔才卡一次，怎么连续记录几天？', 'How can I catch a problem that only happens sometimes?', '首周观察', 'First-week checks'],
      ['monitor', '哪里能看到三网延迟和自己的连接记录？', 'Where can I see latency and my connection history?', '监控面板', 'Dashboard'],
    ],
  },
  {
    id: 'fix', label: ['使用中出现故障', 'Something broke'],
    icon: 'M2 12h5l3-8 4 16 3-8h5',
    questions: [
      ['one-timeout', '同一台服务器，为什么只有一个节点超时？', 'Why does only one connection time out?', '单节点超时', 'One timeout'],
      ['connected-no-internet', '明明显示已连接，为什么打不开网页？', 'Why do pages fail when the app says connected?', '网页打不开', 'No browsing'],
      ['unexpected-ip', '开了全局模式，为什么还显示本地 IP？', 'Why can a website still see my local IP?', '检查出口', 'Check the exit'],
      ['diagnose', '手机能用、电脑不能用，或者都连不上？', 'Only one device works, or nothing connects?', '更多故障', 'All symptoms'],
    ],
  },
]
const selected = ref(0)
const saved = ref('')
const ready = ref(false)
const tabs = ref(null)
function restoreScene() {
  selected.value = Math.max(0, scenes.findIndex(s => s.id === location.hash.slice(1)))
}
onMounted(() => {
  ready.value = true
  restoreScene()
  window.addEventListener('hashchange', restoreScene)
  try {
    const state = JSON.parse(localStorage.getItem('vfg.21'))
    const p = state?.files?.[state.idx]
    if (p && (p.planned || p.data || p.done?.length || p.buy?.offers?.some(o => o.price || o.renew) || p.name))
      saved.value = p.kind === 'buy' ? 'measure?scope=buy' : 'plan'
  } catch { /* Reading never depends on storage. */ }
})
onBeforeUnmount(() => window.removeEventListener('hashchange', restoreScene))
function select(i) {
  selected.value = i
  history.replaceState(history.state, '', '#' + scenes[i].id)
}
function move(event) {
  const n = scenes.length
  const i = selected.value
  const target = { ArrowDown:(i+1)%n, ArrowRight:(i+1)%n, ArrowUp:(i+n-1)%n, ArrowLeft:(i+n-1)%n, Home:0, End:n-1 }[event.key]
  if (target == null) return
  event.preventDefault()
  select(target)
  nextTick(() => tabs.value?.querySelector('[aria-selected="true"]')?.focus({preventScroll:true}))
}
</script>

<template>
  <main class="board" :class="{ night }">
    <section class="instrument" aria-labelledby="cover-title">
      <div class="wrap b-grid">
        <RelayScene />
        <div class="b-copy">
          <div class="book-mark">
            <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 5 7 7-7 7m10 0h8"/></svg>
            VPS FIELD GUIDE <span>v5.0</span>
          </div>
          <h1 id="cover-title">{{ t('用自己的 VPS','Your own VPS.') }}<br><em>{{ t('搭建 VPN','Your own VPN.') }}</em></h1>
          <p>{{ t('挑选服务器、测试线路，再连上手机和电脑。跟着图文教程自己搭，或让 AI 一步步带你完成。', 'Choose a server, test the route and connect your devices. Follow the guide or let AI walk you through it.') }}</p>
          <div class="row">
            <a class="primary" :href="url('assistant?stage=quick')">
              <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6"/></svg>
              {{ t('让 AI 带我开始','Start with AI') }}
            </a>
            <a class="ask" :href="url(guideId)">
              <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/></svg>
              {{ t('在线阅读', 'Read the guide') }}
            </a>
          </div>
          <a v-if="saved" class="last" :href="url(saved)">{{ saved === 'measure?scope=buy' ? t('继续买前测线', 'Resume pre-purchase tests') : t('继续上次的检查', 'Resume checks') }} →</a>
        </div>
      </div>
    </section>
    <nav class="wrap route-board" aria-labelledby="route-title">
      <h2 id="route-title">{{ t('新手五步教程','Five steps to get started') }}</h2>
      <ol class="route-list">
        <li v-for="(step,i) in start" :key="step.id">
          <a :href="url(guideId) + '#' + step.id">
            <RouteIcon :step="step.id"/>
            <b>{{ String(i+1).padStart(2,'0') }}</b>
            <strong>{{ step.title[+en] }}</strong>
            <small>{{ step.tip[+en] }}</small>
            <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
          </a>
        </li>
      </ol>
    </nav>
    <section class="wrap scenarios" aria-labelledby="scene-title">
      <h2 id="scene-title">{{ t('你现在是哪种情况？','What brings you here?') }}</h2>
      <div class="scene-layout">
        <div class="scene-tabs" ref="tabs" role="tablist" aria-labelledby="scene-title" aria-orientation="vertical" @keydown="move">
          <button v-for="(s,i) in scenes" :key="s.id" :id="'tab-'+s.id" role="tab"
            :aria-selected="selected===i" :aria-controls="'questions-'+s.id" :tabindex="selected===i ? 0 : -1"
            :disabled="!ready" @click="select(i)">
            <svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path :d="s.icon"/></svg>
            {{ s.label[+en] }}
            <svg class="ic scene-chevron" aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>
          </button>
        </div>
        <div>
          <div class="scene-panel" v-for="(s,i) in scenes" :key="s.id" :id="'questions-'+s.id"
            :hidden="selected!==i" :aria-labelledby="'tab-'+s.id" role="tabpanel">
            <a v-for="q in s.questions" :key="q[0]" :href="url(q[0])">
              <span>{{ q[1+Number(en)] }}</span><small>{{ q[3+Number(en)] }}</small>
              <svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
            </a>
            <figure v-if="s.id==='peak' && selected===i">
              <a :href="url('monitor')"><img loading="lazy" :src="en ? enPanel : zhPanel" :alt="t('Field Monitor 监控面板示例', 'Field Monitor example')"/></a>
              <figcaption>{{t('示例数据 · 实际监测在你的电脑上运行','Sample data · Live checks run on your computer')}}</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
    <nav class="wrap more" :aria-label="t('常用工具','Useful tools')">
      <a v-for="item in [
        ['monitor','监控面板','Dashboard'],['report','验收报告','Report'],['faq','常见问题','FAQ'],
        ['glossary','VPS 小词典','Glossary'],['cases','实测记录','Field notes']
      ]" :key="item[0]" :href="url(item[0])">{{item[1+Number(en)]}} ↗</a>
    </nav>
  </main>
</template>
