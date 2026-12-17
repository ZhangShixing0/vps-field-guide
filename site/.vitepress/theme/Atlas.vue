<script setup>
import { computed, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { link } from '../../coach.mjs'

const { lang } = useData()
const en = computed(() => lang.value === 'en')
const t = (zh, english) => (en.value ? english : zh)
const url = (id) => withBase('/' + link(id, en.value))
const routes = computed(() => [
  {
    id: 'buy',
    name: t('还在选机', 'Shopping'),
    heading: t('买 VPS 之前，', 'Choosing a VPS?'),
    emph: t('先比晚高峰。', 'Test after dark.'),
    copy: t(
      '用自己的网络对比候选线路。问清续费价和退款条件，再决定买哪台。',
      'Compare routes from your own network. Check renewals and refunds before buying.',
    ),
    action: t('开始选机', 'Compare offers'),
    target: 'buy',
    links: [
      [
        'buy#compare',
        '首年便宜，续费贵不贵？',
        'How much will renewal cost?',
        '对比两年总价',
        'Compare two-year costs',
      ],
      [
        'buy#ask',
        '下单前该问客服什么？',
        'What should I ask the provider?',
        '测试地址与退款条件',
        'Test targets and refunds',
      ],
      [
        'measure',
        '晚上用会不会很慢？',
        'Will it slow down at night?',
        '用自己的网络分时测试',
        'Compare time slots on your network',
      ],
    ],
  },
  {
    id: 'new',
    name: t('刚买好', 'New VPS'),
    heading: t('刚买好 VPS，', 'Your first VPS.'),
    emph: t('怎么搭 VPN？', 'Set up a VPN.'),
    copy: t(
      '把手册里的指令发给 AI，先确认能登录，再按你的设备和网络选一种搭法。最后用自己的手机或电脑验证。',
      'Send a guide prompt to your AI. Check access, choose a setup for your network and verify it on your own device.',
    ),
    action: t('生成 AI 指令', 'Get my AI prompt'),
    target: 'assistant',
    links: [
      [
        'unbox',
        '拿到服务器，第一步做什么？',
        'Where do I start?',
        '从商家控制台登录',
        'Sign in from the provider console',
      ],
      [
        'plan',
        '哪种搭法适合我的设备？',
        'Which setup fits my devices?',
        '按实际用途选择',
        'Choose a setup for your needs',
      ],
      [
        'report',
        '连上了，怎么知道能用？',
        'How do I know it works?',
        '核对网页、出口和恢复情况',
        'Check sites, exit address and recovery',
      ],
    ],
  },
  {
    id: 'fix',
    name: t('用着有问题', 'Troubleshooting'),
    heading: t('明明连上了，', 'Connected, but'),
    emph: t('网页打不开？', 'nothing loads?'),
    copy: t(
      '在同一网络打开两个常用网站。先缩小故障范围，再决定要改什么。',
      'Compare two familiar sites on one network. Narrow down the problem before changing settings.',
    ),
    action: t('开始排查', 'Troubleshoot'),
    target: 'diagnose',
    links: [
      [
        'one-timeout',
        '只有一个节点超时',
        'One connection times out',
        '在同一网络换节点对照',
        'Switch connections on the same network',
      ],
      [
        'connected-no-internet',
        '已连接，网页却打不开',
        'Connected but pages will not load',
        '确认哪些网站受影响',
        'Identify the affected sites',
      ],
      [
        'unexpected-ip',
        '为什么还显示本地 IP？',
        'Why is my local IP visible?',
        '区分网页、DNS 和 WebRTC',
        'Separate web, DNS and WebRTC checks',
      ],
    ],
  },
])
const index = ref(1)
const current = computed(() => routes.value[index.value])
const saved = ref('')
const interactive = ref(false)
onMounted(() => {
  interactive.value = true
  const idx = routes.value.findIndex((x) => x.id === location.hash.slice(1))
  if (idx >= 0) index.value = idx
  try {
    const state = JSON.parse(localStorage.getItem('vfg.21'))
    const p = state?.files?.[state.idx]
    if (p && (p.planned || p.data || p.done?.length || p.buy?.city || p.name))
      saved.value = p.kind === 'buy' ? 'buy' : 'plan'
  } catch {
    /* Reading the handbook never requires storage. */
  }
})
function select(i) {
  index.value = i
  history.replaceState(history.state, '', '#' + current.value.id)
}
const path = computed(() => [
  [
    'buy',
    '挑一台合适的 VPS',
    'Choose a VPS',
    '先看用途、续费和退款条件',
    'Check needs, renewals and refunds',
  ],
  ['unbox', '第一次登录', 'Sign in', '从商家网页试一次登录', 'Try the provider console'],
  [
    'measure',
    '试试晚高峰',
    'Test at busy hours',
    '对比早晚的连接情况',
    'Compare different times of day',
  ],
  ['plan', '连上第一台设备', 'Connect a device', '按用途选择连接方式', 'Pick how to connect'],
  [
    'report',
    '检查并保存结果',
    'Verify the result',
    '核对网页和手机，留一份报告',
    'Check your devices and save a report',
  ],
])
const run = ref(2)
const trials = computed(() => [
  [t('立即断开 · 第一次', 'Immediate disconnect · 1'), 1.515, '12.469'],
  [t('立即断开 · 第二次', 'Immediate disconnect · 2'), 1.546, '12.329'],
  [t('连上后一直没回应', 'Connected but no reply'), 17.265, '10.140'],
])
</script>
<template>
  <main class="board">
    <nav class="small-nav" :aria-label="t('常用工具', 'Quick links')">
      <a :href="url('beginner-walkthrough')"
        ><svg class="ic" viewBox="0 0 24 24">
          <path
            d="M12 6c-3-2-7-2.5-10-1.5V19c3-1 7-1 10 1 3-2 7-2 10-1V4.5C19 3.5 15 4 12 6v14"
          /></svg
        >{{ t('在线阅读', 'Guide') }}</a
      >
      <a :href="url('assistant')"
        ><svg class="ic" viewBox="0 0 24 24">
          <path
            d="M10 3C9 10 8 11 1 12c7 1 8 3 9 10 1-7 3-9 10-10-7-1-9-2-10-9ZM19 1v6m-3-3h6"
          /></svg
        >{{ t('AI 部署', 'AI setup') }}</a
      >
      <a :href="url('report')"
        ><svg class="ic" viewBox="0 0 24 24">
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 8h8m-8 4h8m-8 4h4" /></svg
        >{{ t('验收报告', 'Report') }}</a
      >
    </nav>
    <section class="instrument">
      <div class="wrap b-grid">
        <div class="b-copy">
          <div class="tabs" role="group" :aria-label="t('当前阶段', 'Current stage')">
            <button
              v-for="(r, i) in routes"
              :key="r.id"
              :disabled="!interactive"
              :aria-pressed="index === i"
              @click="select(i)"
            >
              {{ r.name }}
            </button>
          </div>
          <h1>
            {{ current.heading }}<br /><em>{{ current.emph }}</em>
          </h1>
          <p>{{ current.copy }}</p>
          <div class="row">
            <a class="primary" :href="url(current.target) + (index === 1 ? '?stage=new' : '')"
              >{{ current.action
              }}<svg class="ic" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7" /></svg
            ></a>
            <a v-if="index === 1" class="ask" :href="url('beginner-walkthrough') + '#access'"
              >{{ t('自己跟着手册做', 'Follow the guide') }} →</a
            >
            <a v-else class="ask" :href="url('assistant') + '?stage=' + current.id"
              ><svg class="ic" viewBox="0 0 24 24">
                <path
                  d="M10 3C9 10 8 11 1 12c7 1 8 3 9 10 1-7 3-9 10-10-7-1-9-2-10-9ZM19 1v6m-3-3h6"
                /></svg
              >{{ t('让 AI 带我做', 'Ask AI') }}</a
            >
          </div>
          <a class="last" v-if="saved" :href="url(saved)"
            >{{
              saved === 'buy'
                ? t('继续上次选购', 'Resume shopping')
                : t('继续上次的检查', 'Resume checks')
            }}
            →</a
          >
        </div>
        <nav class="field-shortcuts" :aria-label="t('常见问题', 'Common questions')">
          <div class="field-heading">
            <span>{{ t('从这里开始', 'Start here') }}</span
            ><span aria-hidden="true">FIELD GUIDE &nbsp; / &nbsp; 0{{ index + 1 }}</span>
          </div>
          <a v-for="([id, zh, eng, desc, sub], i) in current.links" :key="id" :href="url(id)">
            <span class="field-num">0{{ i + 1 }}</span>
            <span
              ><strong>{{ t(zh, eng) }}</strong
              ><small>{{ t(desc, sub) }}</small></span
            >
            <svg class="ic" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 12h17m-7-7 7 7-7 7" />
            </svg>
          </a>
        </nav>
      </div>
    </section>
    <section class="start-path">
      <div class="wrap">
        <div class="path-head">
          <h2>{{ t('第一次搭 VPN，从哪开始？', 'Your first VPN, step by step') }}</h2>
          <a :href="url('beginner-walkthrough')">{{ t('阅读完整教程', 'Full walkthrough') }} →</a>
        </div>
        <ol>
          <li v-for="([id, name, enName, tip, enTip], i) in path" :key="id">
            <a
              :href="
                url(id) + (id === 'plan' ? '?stage=new' : id === 'measure' ? '?scope=host' : '')
              "
              ><b>{{ i + 1 }}</b
              ><span
                >{{ t(name, enName) }}<small>{{ t(tip, enTip) }}</small></span
              ></a
            >
          </li>
        </ol>
      </div>
    </section>
    <section class="study">
      <div class="wrap studygrid">
        <div class="caption">
          <div class="edition"><i></i>{{ t('实测手记', 'FIELD NOTES') }}<span>/</span>QQG</div>
          <h2>
            {{ t('常用线路断了，', 'If the usual route fails,') }}<br />{{
              t('多久能重新打开网页？', 'when will pages load again?')
            }}
          </h2>
          <p>
            {{
              t(
                '我们在同一台服务器上试了三次。前两次，软件立即发现断线，约 1.5 秒后就能用备用线路打开网页。第三次看似连上了，却一直没回应。软件可能要等到超时才换线路，那次花了约 17 秒。',
                'We ran three tests on one server. Twice, the app detected a disconnect immediately and a new page loaded via the backup in about 1.5 seconds. In the third test, the connection stayed open but stopped responding. The app may have waited for a timeout before switching. That test took about 17 seconds.',
              )
            }}
          </p>
          <a :href="url('failover-test')">{{ t('查看测试方法', 'Read the method') }} →</a>
        </div>
        <div class="data">
          <h3>
            {{ t('切到备用线路，网页多久能打开？', 'Time until a new page loaded via the backup') }}
          </h3>
          <button
            v-for="([text, time], i) in trials"
            :key="i"
            class="samplebar"
            :disabled="!interactive"
            :aria-pressed="run === i"
            @click="run = i"
          >
            <span>{{ text }}</span
            ><strong>{{ time }} s</strong><i :style="{ '--w': time * 5 + '%' }"></i>
          </button>
          <p aria-live="polite">
            {{
              t(
                '选择上面任意一轮，查看恢复后的情况。这一轮，常用线路恢复后又过了 ' +
                  trials[run][2] +
                  ' 秒，新打开的网页才重新走常用线路。',
                'Select a trial above. Returning to the usual route after recovery took ' +
                  trials[run][2] +
                  ' seconds.',
              )
            }}
          </p>
        </div>
      </div>
    </section>
    <nav class="wrap more" :aria-label="t('常用入口', 'More resources')">
      <a
        v-for="[id, a, b] in [
          ['beginner-walkthrough', '在线阅读', 'Read online'],
          ['buy', '选购 VPS', 'Buy a VPS'],
          ['assistant', 'AI 部署', 'AI setup'],
          ['measure', '定时测线', 'Schedule tests'],
          ['report', '验收报告', 'Report'],
          ['week', '首周观察', 'First week'],
          ['monitor', '监控面板', 'Field Monitor'],
          ['diagnose', '故障排查', 'Troubleshooting'],
          ['faq', '常见问题', 'FAQ'],
          ['glossary', 'VPS 小词典', 'VPS Glossary'],
          ['cases', '实测记录', 'Field notes'],
        ]"
        :key="id"
        :href="url(id)"
        >{{ t(a, b) }} ↗</a
      >
    </nav>
  </main>
</template>
