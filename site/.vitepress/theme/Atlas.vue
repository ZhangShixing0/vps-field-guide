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
    units: t(['线路 A', '线路 B', '线路 C'], ['Line A', 'Line B', 'Line C']),
  },
  {
    id: 'new',
    name: t('刚买好', 'New VPS'),
    heading: t('这台 VPS，', 'Your new VPS.'),
    emph: t('晚高峰稳吗？', 'Peak-hour ready?'),
    copy: t(
      '趁还在退款期，先试一次备用登录，再用你平时的网络对比三个时段。',
      'Check recovery access and compare three time windows on your own network before your refund expires.',
    ),
    action: t('开始新机检查', 'Check my VPS'),
    target: 'plan',
    units: t(['平峰', '下午', '晚高峰'], ['Quiet', 'Afternoon', 'Evening']),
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
    units: t(['网站 A', '网站 B', '网站 C'], ['Site A', 'Site B', 'Site C']),
  },
])
const index = ref(1),
  period = ref(2),
  count = ref(30),
  run = ref(2)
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
  period.value = 2
  count.value = 30
  history.replaceState(history.state, '', '#' + current.value.id)
}
// Synthetic readings only. Never imported, saved or used to build a report.
const samples = [
  [
    122, 114, 112, 108, 107, 114, 105, 108, 104, 102, 112, 121, 129, 118, 114, 106, 102, 110, 116,
    114, 118, 109, 111, 108, 116, 101, 108, 111, 102, 106,
  ],
  [
    131, 148, 144, 128, 125, 115, 125, 142, 156, 157, 153, 135, 118, 132, 165, 146, 165, 178, 162,
    151, 148, 142, 138, 139, 131, 137, 149, 172, 155, 148,
  ],
  [
    128,
    136,
    144,
    142,
    132,
    135,
    145,
    156,
    180,
    212,
    249,
    265,
    254,
    223,
    null,
    210,
    175,
    145,
    150,
    162,
    205,
    234,
    null,
    null,
    269,
    null,
    235,
    null,
    null,
    193,
  ],
]
const hits = computed(() =>
  samples.map((row) => row.slice(0, count.value).filter((v) => v !== null).length),
)
const failures = computed(() => count.value - hits.value[period.value])
const trials = computed(() => [
  [t('主路立即断开 · 第一轮', 'Immediate disconnect · 1'), 1.515, '12.469'],
  [t('主路立即断开 · 第二轮', 'Immediate disconnect · 2'), 1.546, '12.329'],
  [t('已连接，TLS 无响应', 'Connected, no TLS response'), 17.265, '10.140'],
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
            <a class="ask" :href="url('assistant') + '?stage=' + current.id"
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
        <section
          class="monitor"
          :aria-label="t('模拟测线，与个人记录分开', 'Sample data, separate from your records')"
        >
          <div class="readhead">
            <span class="sampletag"
              ><svg class="ic" viewBox="0 0 24 24"><path d="M1 12h6L11 3l3 18 4-9h5" /></svg
              >{{ t('模拟测线', 'Sample run') }}</span
            >
            <div class="toggle" role="group" :aria-label="t('样本次数', 'Sample size')">
              <button
                v-for="n in [1, 30]"
                :key="n"
                :disabled="!interactive"
                @click="count = n"
                :aria-pressed="n === count"
              >
                {{ n }}{{ t(' 次', n === 1 ? ' trial' : ' trials') }}
              </button>
            </div>
          </div>
          <div class="numbers" aria-live="polite">
            <div>
              <strong>{{ hits[period] }}</strong
              ><span> / {{ count }}</span> {{ t('次连接成功', 'connected') }}
            </div>
            <b :class="{ warning: failures }">{{
              count === 1
                ? t('样本少，先补测', 'Too few trials')
                : failures
                  ? t(failures + ' 次失败，建议复测', failures + ' failed. Retest.')
                  : t('本轮全部连通', 'All connected')
            }}</b>
          </div>
          <svg
            viewBox="0 0 635 207"
            role="img"
            :aria-label="t('模拟延迟，叉号表示失败。', 'Sample latency. Crosses mean failures.')"
          >
            <defs>
              <linearGradient id="bars" x1="0" y1="0" x2="0" y2="1">
                <stop stop-color="#82efba" />
                <stop offset="1" stop-color="#4db89b" stop-opacity=".22" />
              </linearGradient>
            </defs>
            <g
              v-for="n in [0, 100, 200, 300]"
              :key="n"
              :transform="'translate(0 ' + (182 - n * 0.53) + ')'"
            >
              <path d="M3 0h538" stroke="#354541" :stroke-dasharray="n ? '4 5' : 'none'" />
              <text x="632" y="5" fill="#a2b5b4" font-size="14" text-anchor="end">{{ n }} ms</text>
            </g>
            <g :key="index + '-' + period + '-' + count">
              <g
                v-for="(ms, i) in samples[period]"
                :key="i"
                :transform="'translate(' + (12 + i * 18) + ' 0)'"
              >
                <path v-if="i >= count" d="M0 177v5" stroke="#4a585d" stroke-width="8" />
                <g v-else-if="ms === null" class="fault" stroke="#ff8d69" stroke-width="2.4">
                  <path d="M-4 169l8 8m0-8-8 8" />
                  <path opacity=".4" stroke-dasharray="2 6" d="M0 163V19" />
                </g>
                <g v-else class="reading" :style="{ '--delay': i * 11 + 'ms' }">
                  <title>{{ ms }} ms</title>
                  <rect
                    x="-5.2"
                    :y="182 - ms * 0.53"
                    width="10.4"
                    :height="ms * 0.53"
                    rx="2.5"
                    fill="url(#bars)"
                  />
                  <rect
                    x="-5.2"
                    :y="182 - ms * 0.53"
                    width="10.4"
                    height="3"
                    rx="1.5"
                    fill="#baffbf"
                  />
                </g>
              </g>
            </g>
          </svg>
          <div class="periods">
            <button
              v-for="(l, i) in current.units"
              :disabled="!interactive"
              :key="i"
              :aria-pressed="period === i"
              @click="period = i"
            >
              {{ l }}<span>{{ hits[i] }}/{{ count }}</span>
            </button>
          </div>
          <div class="legend">
            <span><i></i>{{ t('延迟', 'Latency') }}</span
            ><span><b>×</b> {{ t('失败', 'Failure') }}</span>
            <a
              :href="
                url(index === 0 ? 'buy' : 'measure') +
                (index === 1 ? '?scope=host' : '') +
                '#import'
              "
              >{{ t('导入我的测量', 'Import my tests') }} →</a
            >
          </div>
        </section>
      </div>
    </section>
    <section class="study">
      <div class="wrap studygrid">
        <div class="caption">
          <div class="edition"><i></i>{{ t('实测手记', 'FIELD NOTES') }}<span>/</span>QQG</div>
          <h2>
            {{ t('备用明明能连，', 'The backup works.') }}<br />{{ t('为什么还要等 ', 'Why wait ')
            }}<em>{{ t('17 秒', '17 seconds') }}</em
            >{{ t('？', '?') }}
          </h2>
          <a :href="url('failover-test')">{{ t('查看测试方法', 'Read the method') }} →</a>
        </div>
        <div class="data">
          <h3>
            {{
              t(
                '从主路故障到备用的首个新请求成功',
                'Time to the first successful new request on backup',
              )
            }}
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
                '同一台 VPS、同一 Wi-Fi。这轮主路恢复后，首次经主路成功用了 ' +
                  trials[run][2] +
                  ' 秒。',
                'Same VPS and Wi-Fi. The first new request on the restored primary took ' +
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
          ['diagnose', '故障排查', 'Troubleshooting'],
          ['faq', '常见问题', 'FAQ'],
          ['cases', '实测记录', 'Field notes'],
        ]"
        :key="id"
        :href="url(id)"
        >{{ t(a, b) }} ↗</a
      >
    </nav>
  </main>
</template>
