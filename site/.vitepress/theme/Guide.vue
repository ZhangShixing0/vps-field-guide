<script setup>
import { computed, onMounted, reactive, ref, watch, nextTick } from 'vue'
import { useData, withBase } from 'vitepress'
import { fields, defaults, route, states } from '../../route.mjs'
import {
  clean,
  cleanServer,
  serverText,
  rows,
  findings,
  headings,
  exitText,
  verdict,
  evidenceText,
  manualText,
} from '../../evidence.mjs'
import { origin, base, repo } from '../../catalog.mjs'
defineProps({ mode: String })
const { lang } = useData(),
  en = computed(() => lang.value === 'en'),
  t = (a, b) => (en.value ? b : a)
const local = (id) =>
  t('', 'en/') + id.split('#')[0] + '.html' + (id.includes('#') ? '#' + id.split('#')[1] : '')
const url = (id) => withBase('/' + local(id)),
  absolute = (id) => origin + base + local(id)
const key = 'vfg.2',
  a = reactive({ ...defaults }),
  done = ref([]),
  status = ref({}),
  data = ref(null),
  server = ref(null),
  ready = ref(false),
  saved = ref(true),
  message = ref(''),
  stage = ref(0),
  focus = ref(null),
  fallback = ref('')
const active = computed(() => fields.filter(([k]) => k !== 'exit' || a.goal !== 'lan'))
const plan = computed(() => route(a, en.value)),
  result = computed(() =>
    server.value?.ssh === 'error'
      ? t('SSH 配置检查失败，先排查再变更', 'SSH validation failed. Investigate before changes')
      : verdict(plan.value, status.value, data.value, en.value),
  )
const answers = computed(() =>
  active.value
    .map(([k, x, y, opts]) => '- ' + t(x, y) + ' · ' + opts.find((o) => o[0] === a[k])[en.value ? 2 : 1])
    .join('\n'),
)
const list = computed(() =>
  plan.value.steps
    .map((s, i) => i + 1 + '. [' + s.title + '](' + absolute(s.page) + ') ' + s.body)
    .join('\n'),
)
const report = () =>
  [
    '# VPS Field Guide 2.0 · ' + result.value,
    new Date().toISOString(),
    plan.value.title,
    answers.value,
    '## ' + t('自动观测', 'Imported observations'),
    evidenceText(data.value, en.value),
    serverText(server.value, en.value),
    '## ' + t('用户自报', 'User observations'),
    manualText(plan.value, status.value, en.value),
    '## ' + t('复测路线', 'Retest plan'),
    list.value,
  ].join('\n\n')
const prompt = computed(() =>
  [
    t(
      '请用中文指导我。先读取以下 Skill 和对应教程。无法读取请明确告知。检查已知条件，只问缺失信息。先只读检查，按授权逐步操作。不要索取密码、私钥或完整配置。修改前说明风险、备份和恢复方式，验证新登录后再收紧 SSH。将实测、用户自报和未测分开，最后交付脱敏报告。',
      'Guide me in English. Read the linked skill and relevant chapters. Say if unavailable. Ask only for missing facts. Inspect read-only first. Work within authorization. Never request secrets. Explain risk, backup and recovery before changes. Verify fresh access before tightening SSH. Deliver a redacted report separating observations, user claims and unknowns.',
    ),
    repo,
    'https://raw.githubusercontent.com/ZhangShixing0/vps-field-guide/main/skills/deploy-personal-vps/SKILL.md',
    answers.value,
    plan.value.title,
    list.value,
    manualText(plan.value, status.value, en.value),
    evidenceText(data.value, en.value),
    serverText(server.value, en.value),
  ].join('\n\n'),
)
onMounted(() => {
  try {
    const old = JSON.parse(localStorage.getItem(key) || '{}')
    for (const [k, , , opts] of fields) if (opts.some((o) => o[0] === old.a?.[k])) a[k] = old.a[k]
    if (old.server) server.value = cleanServer(old.server)
    if (old.data) data.value = clean(old.data)
    done.value = plan.value.steps.map((_, i) => i).filter((i) => old.done?.includes(i))
    for (const c of plan.value.checks)
      if (states.some((s) => s[0] === old.status?.[c.id] && (c.optional || s[0] !== 'na')))
        status.value[c.id] = old.status[c.id]
    if (old.planned) stage.value = 2
  } catch {
    saved.value = false
  }
  ready.value = true
})
const planned = ref(false)
watch(
  [a, done, status, data, server, stage, ready],
  () => {
    if (!ready.value) return
    planned.value = stage.value === 2
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          a,
          done: done.value,
          status: status.value,
          data: data.value,
          server: server.value,
          planned: planned.value,
        }),
      )
    } catch {
      saved.value = false
    }
  },
  { deep: true },
)
function change() {
  done.value = []
  status.value = {}
  message.value = ''
  fallback.value = ''
}
async function go(n) {
  stage.value = n
  message.value = ''
  fallback.value = ''
  await nextTick()
  focus.value?.focus()
  focus.value?.scrollIntoView({ block: 'start' })
}
function reset() {
  if (
    !confirm(
      t('清除本浏览器中的路线、测量和验收记录？', 'Clear the local route, measurements and checks?'),
    )
  )
    return
  Object.assign(a, defaults)
  server.value = null
  data.value = null
  change()
  go(0)
}
async function copy(text) {
  fallback.value = ''
  try {
    await navigator.clipboard.writeText(text)
    message.value = t('已复制', 'Copied')
  } catch {
    fallback.value = text
    message.value = t('请手动复制下方文字', 'Copy the text below manually')
  }
}
function download(name, text) {
  const href = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = href
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(href), 30000)
}
async function load(e) {
  const file = e.target.files[0]
  if (!file) return
  try {
    if (file.size > 1000000) throw Error()
    const raw = JSON.parse((await file.text()).replace(/^\uFEFF/, ''))
    if (raw.schema === 'vfg-server-2') {
      server.value = cleanServer(raw)
      delete status.value.access
      delete status.value.ports
      message.value = t(
        '已导入服务器检查。请另验恢复通道和公网端口。',
        'Server snapshot imported. Verify recovery and public reachability separately.',
      )
      e.target.value = ''
      return
    }
    const next = clean(raw)
    data.value = next
    delete status.value.peak
    delete status.value.app
    delete status.value.fixed
    message.value = t('已导入。请重新核对时段和出口。', 'Imported. Review the windows and exit again.')
  } catch {
    message.value = t(
      '未导入。请选择工具生成的 measurements.json 或 server.json，原记录保持不变。',
      'Import failed. Choose measurements.json or server.json. Existing data is unchanged.',
    )
  }
  e.target.value = ''
}
const os = ref('win'),
  timed = ref(true),
  times = ref('11:00,16:00,20:30'),
  days = ref(2),
  port = ref(443),
  count = ref(30),
  proxy = ref(false),
  proxyPort = ref(7890)
const valid = (x, max) => Number.isInteger(x) && x > 0 && x <= max
const command = computed(() => {
  const slots = times.value.split(',').map((x) => x.trim())
  if (
    !valid(port.value, 65535) ||
    !valid(count.value, 120) ||
    (proxy.value && !valid(proxyPort.value, 65535)) ||
    (timed.value &&
      (!valid(days.value, 7) ||
        slots.length * days.value > 84 ||
        !slots.every((x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x))))
  )
    return ''
  return (
    (os.value === 'win' ? 'py' : 'python3') +
    ' field_probe.py --port ' +
    port.value +
    ' --count ' +
    count.value +
    (timed.value ? ' --at ' + slots.join(',') + ' --days ' + days.value : '') +
    (proxy.value ? ' --verify-exit ' + proxyPort.value : '')
  )
})
</script>
<template>
  <div class="guide">
    <div class="trail">
      <a
        v-for="[id, x, y] in [
          ['plan', '选路线', 'Plan'],
          ['measure', '定时测线', 'Measure'],
          ['assistant', '交给 AI', 'AI guide'],
          ['report', '验收报告', 'Report'],
        ]"
        :key="id"
        :aria-current="mode === id ? 'page' : undefined"
        :href="url(id)"
        >{{ t(x, y) }}</a
      >
    </div>
    <p class="quiet">
      {{
        saved
          ? t(
              '路线、进度和导入的摘要只保存在本浏览器。换设备前请导出。',
              'Your plan, progress and imported summary stay in this browser. Export before switching devices.',
            )
          : t('浏览器存储不可用，请及时导出。', 'Storage unavailable. Export before leaving.')
      }}
    </p>
    <p v-if="ready && !planned && (mode === 'assistant' || mode === 'report')" class="notice">
      {{
        t(
          '还没有生成个人路线。下方使用初始选项。',
          'No saved plan yet. Initial choices are shown below.',
        )
      }}
      <a :href="url('plan')">{{ t('先回答几个问题', 'Personalize first') }} →</a>
    </p>
    <div v-if="mode === 'plan'" ref="focus" tabindex="-1" class="stepfocus">
      <template v-if="stage < 2"
        ><div class="pose inspect"><img :src="withBase('/poses.webp')" alt="" /></div>
        <div class="kicker">
          {{ stage + 1 }} / 2　{{
            stage
              ? t('线路与恢复', 'Network and recovery')
              : t('先说用途，不用先懂协议', 'Start with your needs')
          }}
        </div>
        <p>
          {{
            t(
              '不确定就选“还不清楚”或“没试过”。改动答案会重置勾选和人工验收项，已导入的测量摘要会保留，请核对机器。',
              'Choose Unsure or Untested when needed. Changing answers clears progress and manual results. Recheck the retained measurements against your host.',
            )
          }}
        </p>
        <fieldset v-for="[k, x, y, opts] in stage ? active.slice(3) : active.slice(0, 3)" :key="k">
          <legend>{{ t(x, y) }}</legend>
          <label v-for="[id, c, d] in opts" :key="id" :class="{ selected: a[k] === id }"
            ><input type="radio" :name="k" v-model="a[k]" :value="id" @change="change" />{{
              t(c, d)
            }}</label
          >
        </fieldset>
        <div class="actions">
          <button v-if="stage" @click="go(0)">{{ t('上一步', 'Back') }}</button
          ><button class="primary" @click="go(stage + 1)">
            {{ stage ? t('生成我的路线', 'Build my plan') : t('下一步', 'Next') }} →
          </button>
        </div></template
      >
      <template v-else
        ><div class="kicker">
          {{ t('你的建议路线', 'Your suggested route') }} · {{ done.length }} / {{ plan.steps.length }}
        </div>
        <h2>{{ plan.title }}</h2>
        <p>
          {{
            a.goal === 'apps'
              ? t(
                  '你选择了指定应用。先让一个 TCP 节点稳定工作，再按需要比较其他入口。',
                  'You chose selected apps. Verify one TCP entry before comparing alternatives.',
                )
              : a.goal === 'lan'
                ? t(
                    '只为获准的内网网段配置路由，避免误改公网出口。',
                    'Route only permitted private subnets and preserve the intended public path.',
                  )
                : t(
                    '你希望覆盖整台设备。要同时验证默认路由、DNS 和 IPv6。',
                    'Whole-device coverage needs default-route, DNS and IPv6 checks.',
                  )
          }}
        </p>
        <p v-if="plan.blocked" class="notice">
          {{
            t(
              '先完成选机、入口或握手验证，再更新答案。下面是待验证的计划。',
              'Confirm purchase, ingress or handshake prerequisites and update your answers before signing off.',
            )
          }}
        </p>
        <div class="actions">
          <button @click="go(0)">{{ t('调整答案', 'Edit answers') }}</button
          ><button @click="download('route.md', answers + '\n\n' + list)">
            {{ t('下载路线', 'Save plan') }}</button
          ><a :href="url('assistant')">{{ t('让 AI 带我做', 'Use an assistant') }} →</a>
        </div>
        <progress :max="plan.steps.length" :value="done.length"></progress>
        <section v-for="(s, i) in plan.steps" :key="s.page" class="leg">
          <label><input type="checkbox" v-model="done" :value="i" />{{ i + 1 }} · {{ s.title }}</label>
          <p>{{ s.body }}</p>
          <a :href="url(s.page)">{{ t('打开操作步骤', 'Open instructions') }} →</a>
        </section>
        <p>
          {{
            t(
              '勾选用于记进度。验收页会单独记录证据。',
              'Ticks track reading progress. Record evidence separately.',
            )
          }}
        </p></template
      >
    </div>
    <template v-if="mode === 'measure'"
      ><h2>{{ t('生成本机测线命令', 'Prepare a local probe') }}</h2>
      <p>
        {{
          t(
            '在你平时上网的电脑上测。先下载工具包并解压，在含 field_probe.py 的目录打开终端。需要 Python 3.9 或以上，支持 Windows、macOS 和 Linux。',
            'Run on your usual computer. Download and extract the kit, then open a terminal beside field_probe.py. Use Python 3.9+ on Windows, macOS or Linux.',
          )
        }}
      </p>
      <a :href="withBase('/field-tools.zip')" download
        >{{ t('下载测线工具包', 'Download probe kit') }} ↓</a
      >
      <div class="inputs">
        <label
          >{{ t('电脑系统', 'Computer')
          }}<select v-model="os">
            <option value="win">Windows</option>
            <option value="unix">macOS / Linux</option>
          </select></label
        ><label
          >{{ t('采样方式', 'Timing')
          }}<select v-model="timed">
            <option :value="true">{{ t('按时段重复', 'Schedule') }}</option>
            <option :value="false">{{ t('立即测一次', 'Run now') }}</option>
          </select></label
        >
        <template v-if="timed"
          ><label
            >{{ t('本机时刻，英文逗号分隔', 'Local times, comma separated')
            }}<input v-model="times" /></label
          ><label
            >{{ t('每个时刻重复天数', 'Days per slot')
            }}<input type="number" min="1" max="7" v-model.number="days" /></label
        ></template>
        <label
          >{{ t('已开放 TCP 端口', 'Open TCP port')
          }}<input type="number" v-model.number="port" /></label
        ><label
          >{{ t('每轮次数（1–120）', 'Attempts per window (1–120)')
          }}<input type="number" v-model.number="count"
        /></label>
      </div>
      <label
        ><input type="checkbox" v-model="proxy" />{{
          t('额外核对本机 HTTP 代理出口（可选）', 'Also check a local HTTP proxy exit (optional)')
        }}</label
      >
      <p v-if="proxy">
        {{
          t(
            '仅启动时检测一次。ipify 和 Cloudflare 会看到代理出口。本机终端私下输入预期 IP。',
            'Runs once at startup. ipify and Cloudflare see the proxy exit. Enter the expected IP privately in the terminal.',
          )
        }}
        <label
          >{{ t('本机端口', 'Local port') }} <input type="number" v-model.number="proxyPort"
        /></label>
      </p>
      <template v-if="command">
        <pre>{{ command }}</pre>
        <button class="primary" @click="copy(command)">
          {{ t('复制命令', 'Copy command') }}
        </button></template
      >
      <p v-else role="alert">
        {{ t('请检查时刻、端口和次数。', 'Check times, ports and sample counts.') }}
      </p>
      <p>
        {{
          t(
            '运行后按提示输入 1–6 个获准的测试地址，用空格分开。不同端口写成 host@端口。不要输入密码。定时模式从各时刻的下一次开始。保持电脑唤醒和终端开启，Ctrl+C 可停止。',
            'Enter 1–6 authorized targets separated by spaces at the prompt. Use host@port for different ports. Never enter passwords. Each slot starts at its next occurrence. Keep the computer awake and terminal open. Ctrl+C stops the run.',
          )
        }}
      </p>
      <a :href="url('report')"
        >{{ t('测完后导入 measurements.json', 'Import measurements.json when ready') }} →</a
      ></template
    >
    <template v-if="mode === 'assistant'"
      ><h2>{{ t('把当前路线交给助手', 'Hand off the current route') }}</h2>
      <p>
        {{
          t(
            '先在路线页确认答案。下面的文字包含当前选择和已导入的脱敏摘要，发送前请检查。普通聊天助手可以指导操作，实际执行需要本地工具和你的授权。',
            'Review your plan first. Check the choices and redacted summary below before sending. Chat assistants can guide you. Execution requires local tools and authorization.',
          )
        }}
      </p>
      <div class="actions">
        <button class="primary" @click="copy(prompt)">{{ t('复制给 AI', 'Copy for AI') }}</button
        ><a :href="withBase('/deploy-personal-vps.zip')" download
          >{{ t('下载独立 Skill', 'Download standalone skill') }} ↓</a
        >
      </div>
      <details>
        <summary>{{ t('预览完整提示词', 'Review full prompt') }}</summary>
        <pre>{{ prompt }}</pre>
      </details></template
    >
    <template v-if="mode === 'report'"
      ><h2>{{ result }}</h2>
      <p>
        {{ plan.title }} ·
        <a :href="url('plan')">{{ t('核对路线和适用条件', 'Review the plan and prerequisites') }}</a>
      </p>
      <h3>{{ t('自动观测', 'Measured observations') }}</h3>
      <p>
        {{
          t(
            '依次导入电脑的 measurements.json 和可选的服务器 server.json。每次导入替换同类摘要，请先下载旧报告。也可以直接记录人工验收。',
            'Import measurements.json and optionally server.json, one at a time. Each import replaces the same type of summary, so export older reports first. Manual checks work independently.',
          )
        }}
      </p>
      <label
        >{{ t('选择测量文件', 'Choose measurements') }} <input type="file" accept=".json" @change="load"
      /></label>
      <template v-if="data"
        ><p>
          {{ t('已测 / 计划', 'Completed / planned') }} {{ data.runs.length }} / {{ data.plan.length }} ·
          {{ t('错过', 'Missed') }} {{ data.missed.length }} · HTTPS {{ exitText(data.exit, en) }}
        </p>
        <ul class="notice">
          <li v-for="note in findings(data, en)" :key="note">{{ note }}</li>
        </ul>
        <table>
          <thead>
            <tr>
              <th v-for="h in headings(en)" :key="h">{{ h }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in rows(data)" :key="i">
              <td v-for="(v, j) in row" :key="j">{{ v }}</td>
            </tr>
          </tbody>
        </table>
        <p>
          {{
            t(
              'Ping 未应答可能来自过滤。TCP 失败含拒绝和超时。延迟只算成功样本。未知不计入分母。',
              'ICMP silence may reflect filtering. TCP failures include refusals and timeouts. Latency uses successes. Unknowns are excluded from the denominator.',
            )
          }}
        </p></template
      >
      <h3>{{ t('服务器只读检查', 'Read-only server snapshot') }}</h3>
      <p>
        <a :href="withBase('/field-tools.zip')" download>{{ t('下载工具包', 'Download kit') }}</a> ·
        <a href="#server">{{ t('查看如何生成 server.json', 'Create server.json') }}</a>
      </p>
      <pre>{{ serverText(server, en) }}</pre>
      <h3>{{ t('逐项人工验收', 'Record manual checks') }}</h3>
      <p>
        {{
          t(
            '只有亲自验证过才能选通过。未测试的项目请保留原状。',
            'Mark only observed outcomes. Leave untested items open.',
          )
        }}
      </p>
      <label class="checkline" v-for="c in plan.checks" :key="c.id"
        >{{ c.text
        }}<select :value="status[c.id] || 'todo'" @change="status[c.id] = $event.target.value">
          <option
            v-for="[id, x, y] in states.filter((s) => s[0] !== 'na' || c.optional)"
            :key="id"
            :value="id"
          >
            {{ t(x, y) }}
          </option>
        </select></label
      >
      <p>
        <strong>{{ result }}</strong>
      </p>
      <button class="primary" @click="download('vps-report.md', report())">
        {{ t('生成并下载 Markdown 报告', 'Download Markdown report') }}
      </button></template
    >
    <p role="status">{{ message }}</p>
    <textarea
      v-if="fallback"
      readonly
      :value="fallback"
      @focus="$event.target.select()"
      aria-label="Copy"
    ></textarea>
    <button class="clear" @click="reset">{{ t('清除本机记录', 'Clear local records') }}</button>
  </div>
</template>
