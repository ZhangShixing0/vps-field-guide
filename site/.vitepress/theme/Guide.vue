<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useData, withBase } from 'vitepress'
import { fields, states } from '../../route.mjs'
import {
  fresh,
  journey,
  restore,
  transfer,
  archive,
  purchase,
  measurement,
  metrics,
  labels,
  validHours,
  band,
  modes,
  audit,
} from '../../journey.mjs'
import { cleanServer, serverText, rows, headings, exitText, findings } from '../../evidence.mjs'
import { detail, report, handoff, link } from '../../coach.mjs'
import Shopping from './Shopping.vue'
import Probe from './Probe.vue'
const props = defineProps({ mode: String }),
  { lang } = useData(),
  en = computed(() => lang.value === 'en'),
  t = (a, b) => (en.value ? b : a)
const url = (id) => withBase('/' + link(id, en.value))
const key = 'vfg.21',
  files = ref([fresh(props.mode === 'buy' ? 'buy' : 'host')]),
  idx = ref(0),
  ready = ref(false),
  notice = ref(''),
  fallback = ref(''),
  legacy = ref(false),
  editing = ref(false),
  focus = ref(null),
  storage = ref(true)
const p = computed(() => files.value[idx.value]),
  buy = computed(() => p.value.kind === 'buy'),
  q = computed(() => journey(p.value, en.value)),
  s = computed(() => q.value.steps[p.value.cursor]),
  u = computed(() => detail(s.value, en.value)),
  v = computed(() => audit(p.value, en.value)),
  d = computed(() => p.value.data)
const title = (x, i) =>
  (x.kind === 'buy' ? t('选购', 'Shopping') : t('实机', 'Server')) +
  ' ' +
  (i + 1) +
  (x.name ? ' · ' + x.name : '')
const tabs = [
  ['buy', '选购', 'Buy'],
  ['plan', '跟着做', 'Steps'],
  ['measure', '测线', 'Probe'],
  ['assistant', '问 AI', 'Ask AI'],
  ['report', '验收', 'Report'],
]
const expected = computed(() => p.value.transport.toUpperCase() + ' ' + p.value.port)
const ids = computed(() => d.value?.runs[0]?.rows.map((r) => r.target) || [])
const issueNames = computed(() => ({
  fail: t('失败', 'Fail'),
  conflict: t('冲突', 'Conflict'),
  open: t('未完成', 'Open'),
  review: t('待复核', 'Review'),
}))
function save() {
  if (!ready.value) return
  try {
    localStorage.setItem(key, JSON.stringify({ files: files.value, idx: idx.value }))
    storage.value = true
  } catch {
    storage.value = false
  }
}
onMounted(() => {
  try {
    legacy.value = !!localStorage.getItem('vfg.2')
    const old = JSON.parse(localStorage.getItem(key) || 'null')
    if (old?.files?.length) {
      files.value = old.files.map((project) => restore({ schema: 'vfg-project-21', project }))
      idx.value = files.value[old.idx] ? old.idx : 0
    }
    if (props.mode === 'buy' && !buy.value) {
      let i = files.value.findLastIndex((x) => x.kind === 'buy')
      if (i < 0) {
        files.value.push(fresh())
        i = files.value.length - 1
      }
      idx.value = i
    }
    ready.value = true
    save()
    if (location.hash) nextTick(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
  } catch {
    storage.value = false
    ready.value = true
    notice.value = t(
      '读取失败。请先保存原浏览器记录。',
      'Could not load local files. Preserve existing browser data first.',
    )
  }
})
watch([files, idx], save, { deep: true, flush: 'sync' })
watch(idx, () => {
  notice.value = ''
  fallback.value = ''
  editing.value = false
})
function visit(id) {
  save()
  location.href = url(id)
}
function create(kind, from = false) {
  const n = from ? purchase(p.value, '') : fresh(kind)
  files.value.push(n)
  idx.value = files.value.length - 1
  visit(kind === 'buy' ? 'buy' : 'plan')
}
function download(name, body, type = 'text/markdown') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
function exportFile() {
  download(
    'vps-project-' + (idx.value + 1) + '.json',
    JSON.stringify(transfer(p.value), null, 2),
    'application/json',
  )
}
function remove() {
  if (
    !confirm(
      t('删除当前档案和本机历史？请先导出。', 'Delete this file and local history? Export first.'),
    )
  )
    return
  const i = idx.value
  idx.value = 0
  if (files.value.length === 1) files.value = [fresh()]
  else files.value.splice(i, 1)
  visit(buy.value ? 'buy' : 'plan')
}
async function copy(str) {
  try {
    await navigator.clipboard.writeText(str)
    fallback.value = ''
    notice.value = t('已复制，发送前请检查。', 'Copied. Review before sharing.')
  } catch {
    fallback.value = str
    notice.value = t('请手动复制下方文字。', 'Copy the text below manually.')
    await nextTick()
    document.querySelector('.guide textarea')?.focus()
  }
}
async function read(e, project = false) {
  const f = e.target.files[0]
  e.target.value = ''
  if (!f) return
  const current = p.value
  try {
    if (f.size > (project ? 12000000 : 1000000)) throw Error()
    const raw = JSON.parse((await f.text()).replace(/^\uFEFF/, ''))
    if (current !== p.value) throw Error()
    if (project) {
      const n = restore(raw)
      files.value.push(n)
      idx.value = files.value.length - 1
      visit(n.kind === 'buy' ? 'buy' : 'plan')
      return
    }
    if (raw.schema === 'vfg-server-2') {
      if (buy.value) throw Error()
      const next = cleanServer(raw)
      if (
        !confirm(
          t(
            '确认快照属于当前实机？请核对时间。',
            'Does this snapshot belong to the current server? Check the time.',
          ) +
            ' ' +
            next.at,
        )
      )
        return
      archive(current)
      current.server = next
      delete current.status.access
      delete current.status.ports
    } else {
      if (
        !raw.scope &&
        !confirm(
          t(
            '旧文件没有来源标记。你能确认属于当前档案吗？不确定请取消并重测。',
            'Legacy file without origin. Confirm it belongs here, or cancel and retest.',
          ),
        )
      )
        return
      const next = measurement(raw, current.kind, !raw.scope)
      if (
        !confirm(
          title(current, idx.value) +
            ' · ' +
            t(
              '确认编号、目标和网络相符？新结果替换当前测量，旧版进入历史。',
              'Confirm target order, host and network. The previous measurement moves to history.',
            ),
        )
      )
        return
      archive(current)
      current.data = next
      current.status = {}
    }
    notice.value = t('已导入。请核对时段和人工项。', 'Imported. Review periods and manual checks.')
  } catch {
    notice.value = t(
      '未导入。请核对文件类型、来源和当前档案。买前文件不能用于实机，续测私密文件不要上传。',
      'Import rejected. Check type and active file. Keep buying, server and private resume files separate.',
    )
  }
}
function answer(k, value) {
  const x = p.value
  if (x.a[k] === value) return
  archive(x)
  x.a[k] = value
  x.status = {}
  if (!['address', 'udp'].includes(k)) {
    x.done = []
    x.cursor = 0
  } else {
    x.done = x.done.filter((i) => i < 2)
    x.cursor = Math.min(x.cursor, 2)
  }
  x.help = false
  if (k === 'goal') {
    x.transport = value === 'apps' ? 'tcp' : 'udp'
    x.port = value === 'apps' ? 443 : 51820
  }
}
async function move(i, complete = false) {
  const x = p.value
  if (complete && !x.done.includes(x.cursor)) x.done.push(x.cursor)
  x.cursor = Math.max(0, Math.min(i, q.value.steps.length - 1))
  x.help = false
  await nextTick()
  focus.value?.focus()
  focus.value?.scrollIntoView({ block: 'start' })
}
function help() {
  p.value.help = true
  visit('assistant')
}
function calendar(day, what) {
  if (!day) return
  const end = new Date(day + 'T00:00:00Z')
  end.setUTCDate(end.getUTCDate() + 1)
  const stamp = (x) => x.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  download(
    'vps-reminder.ics',
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//VPS Field Guide//EN',
      'BEGIN:VEVENT',
      'UID:' + crypto.randomUUID() + '@vps-field-guide',
      'DTSTAMP:' + stamp(new Date()),
      'DTSTART;VALUE=DATE:' + day.replaceAll('-', ''),
      'DTEND;VALUE=DATE:' + stamp(end).slice(0, 8),
      'SUMMARY:VPS ' + what,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:VPS ' + what,
      'TRIGGER:-P3D',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ].join('\r\n'),
    'text/calendar',
  )
}
function exportReport(x) {
  download('vps-report-' + (idx.value + 1) + '.md', report(x, en.value))
}
function startGuide() {
  p.value.planned = true
  editing.value = false
  move(p.value.cursor)
}
function reviewReport() {
  p.value.cursor = q.value.steps.length - 1
  p.value.help = true
}
</script>
<template>
  <div class="guide">
    <div class="trail">
      <a
        v-for="[id, x, y] in tabs"
        :key="id"
        :aria-current="mode === id ? 'page' : undefined"
        :href="url(id)"
        >{{ t(x, y) }}</a
      >
    </div>
    <template v-if="ready">
      <div class="filebar">
        <small>{{ t('仅在当前浏览器保存。请勿填写密码、私钥、订阅或私人链接。', 'Saved in this browser. Never enter passwords, private keys, subscriptions or private links.') }}</small>
        <label
          >{{ t('当前档案', 'Active file') }}
          <select v-model="idx">
            <option v-for="(x, i) in files" :value="i" :key="i">{{ title(x, i) }}</option>
          </select></label
        >
        <details>
          <summary>{{ t('换设备 · 导入导出 · 历史', 'Transfer · history') }}</summary>
          <p>
            {{
              t(
                '进度仅存本浏览器。单独开一个标签页操作。换设备时私下传递档案，导入会建立副本，不合并。手机测完再导回电脑，选最新副本继续。',
                'Use one tab. Progress stays in this browser. Transfer privately. Import creates a separate copy. After phone checks, bring the latest copy back to your computer.',
              )
            }}
          </p>
          <label
            >{{ t('档案别名，不填密码或地址', 'Nickname, no secrets or addresses') }}
            <input v-model="p.name" maxlength="32"
          /></label>
          <button @click="exportFile">{{ t('导出当前档案', 'Export file') }}</button
          ><label
            >{{ t('导入档案副本', 'Import a copy') }}
            <input class="transfer" type="file" accept=".json" @change="read($event, true)"
          /></label>
          <p>
            {{
              t(
                '档案可能包含地区、公开链接、日期和端口。分享前检查。最近 12 份被替换的记录可另存报告。',
                'Review locations, links, dates and ports before sharing. Save reports for up to 12 previous snapshots.',
              )
            }}
          </p>
          <button v-for="(old, i) in p.history" :key="i" @click="exportReport(old)">
            {{ t('历史报告', 'Previous report') }} {{ i + 1 }} · {{ old.savedAt }}
          </button>
          <div>
            <button @click="create('buy')">{{ t('另一次选购', 'New comparison') }}</button
            ><button @click="create('host')">{{ t('另一台机器', 'New server') }}</button
            ><button @click="remove">{{ t('删除当前档案', 'Delete this file') }}</button>
          </div>
        </details>
      </div>
      <p v-if="legacy" class="quiet">
        {{
          t(
            '检测到 2.0 记录。旧版来源不明，保留在原浏览器，不自动并入。',
            'Legacy data remains in this browser and is excluded from new assessments.',
          )
        }}
      </p>
      <p v-if="!storage" role="alert">
        {{ t('存储不可用，离开前请导出。', 'Storage unavailable. Export before leaving.') }}
      </p>
      <p v-if="notice" class="notice" role="status">
        <button aria-label="Close" @click="notice = ''">×</button> {{ notice }}
      </p>
      <textarea
        class="manualcopy"
        v-if="fallback"
        readonly
        :value="fallback"
        @focus="$event.target.select()"
      ></textarea>
      <div v-if="mode === 'buy'">
        <div v-if="buy" class="task">
          <strong>{{ t('从这里开始', 'Start here') }}</strong>
          <p>
            {{
              t(
                '填需求 → 问商家 → 定时测线 → 对比后再买。随时可以让 AI 带你做其中一步。',
                'Describe needs → ask the seller → schedule tests → compare before paying. Ask AI about any step.',
              )
            }}
          </p>
          <a :href="url('assistant')">{{ t('让 AI 陪我选', 'Shop with AI') }} →</a>
        </div>
        <Shopping
          v-if="buy"
          :p="p"
          :en="en"
          :url="url"
          :copy="copy"
          @purchase="create('host', true)"
        /><button v-else @click="create('buy')">{{ t('新建选购档案', 'Start shopping') }}</button>
      </div>
      <template v-if="mode === 'plan'">
        <template v-if="!buy && (!p.planned || editing)">
          <div class="pose inspect"><img :src="withBase('/poses.webp')" alt="" /></div>
          <p>
            {{
              t(
                '还没买机器？先比较价格和高峰表现。已经买好就从下面开始。',
                'Still shopping? Compare costs and busy hours first. Already bought one? Start below.',
              )
            }}
          </p>
          <a :href="url('buy')">{{ t('我还没买，帮我选', 'Help me choose a VPS') }} →</a>
          <p class="quiet">
            {{
              t(
                '设备数量和流量范围分开选。改动路线会归档旧进度并清空人工结论。换机器请新建档案。',
                'Choose devices and traffic separately. Changing the route archives progress and clears manual claims. Start a new file for another server.',
              )
            }}
          </p>
          <fieldset
            v-for="[k, x, y, opts] in fields.filter(
              ([k]) => !['address', 'udp'].includes(k) && (k !== 'exit' || p.a.goal !== 'lan'),
            )"
            :key="k"
          >
            <legend>{{ t(x, y) }}</legend>
            <label
              v-for="[id, c, e] in opts.filter(([id]) => id !== 'buy')"
              :key="id"
              :class="{ selected: p.a[k] === id }"
              ><input
                type="radio"
                :name="k"
                :value="id"
                :checked="p.a[k] === id"
                @change="answer(k, id)"
              />{{ t(c, e) }}</label
            >
          </fieldset>
          <details open>
            <summary>{{ t('技术条件 · 不知道就先跳过', 'Technical details · skip if unsure') }}</summary>
            <label
              v-for="[k, x, y, opts] in fields.filter(([k]) => k === 'address' || k === 'udp')"
              :key="k"
              >{{ t(x, y) }}
              <select :name="k" :value="p.a[k]" @change="answer(k, $event.target.value)">
                <option v-for="[id, c, e] in opts" :key="id" :value="id">{{ t(c, e) }}</option>
              </select></label
            >
          </details>
          <button
            class="primary"
            @click="startGuide"
          >
            {{ t('开始第一步', 'Start my guide') }} →
          </button></template
        >
        <template v-else>
          <p v-if="!buy && p.cursor === 0">
            {{
              t(
                '刚买到？先在面板找到已经开放的端口，例如实际 SSH 端口。还没安装服务时，443 可能没开。先记下退款日期。',
                'Just bought it? Find an already open port such as the actual SSH port. Port 443 may be closed before setup. Record the refund deadline.',
              )
            }}
            <a :href="url('report#dates')">{{ t('设日历提醒', 'Calendar reminders') }}</a>
          </p>
          <div ref="focus" class="stepfocus" tabindex="-1">
            <div class="kicker">{{ q.title }} · {{ p.cursor + 1 }} / {{ q.steps.length }}</div>
            <progress :max="q.steps.length" :value="p.done.length"></progress>
            <div class="task">
              <small>{{ u.where }}</small>
              <h2>{{ s.title }}</h2>
              <p>{{ s.body }}</p>
              <a :href="url(s.page)">{{ t('打开这一步的操作说明', 'Open this step') }} →</a>
              <p class="advice">{{ t('完成标志', 'What success looks like') }} · {{ u.ok }}</p>
              <div class="actions">
                <button class="primary" @click="move(p.cursor + 1, true)">
                  {{
                    p.cursor === q.steps.length - 1
                      ? t('记下进度', 'Mark done')
                      : t('我完成了，下一步', 'Done, next step')
                  }}</button
                ><button @click="help">{{ t('我卡住了', 'I’m stuck') }}</button
                ><a :href="url('assistant')"
                  >{{ t('让 AI 带我做这一步', 'Ask AI about this step') }} →</a
                >
              </div>
            </div>
            <a
              v-if="!buy && ['multi', 'android', 'ios'].includes(p.a.device)"
              :href="url('unbox#tunnel')"
              >{{ t('手机如何导入和复测', 'Phone setup and retest') }}</a
            >
            <p v-if="!buy && p.cursor === q.steps.length - 1">
              <a :href="url('report')"
                >{{ t('现在去验收并下载报告', 'Verify and download the report') }} →</a
              >
            </p>
            <p v-if="!buy && q.blocked" class="notice">
              {{
                t(
                  '路线条件仍待核对。勾选只记进度，不代表验收。确认条件后更新答案。',
                  'Prerequisites remain open. Progress ticks are separate from evidence. Update your answers when known.',
                )
              }}
            </p>
            <button v-if="!buy" @click="editing = true">{{ t('更新答案', 'Edit answers') }}</button
            ><button v-else @click="create('host', true)">
              {{ t('已买好，建立实机档案', 'Start my purchased server') }}
            </button>
            <ol class="pathlist">
              <li v-for="(item, i) in q.steps" :key="i">
                <button :aria-current="i === p.cursor ? 'step' : undefined" @click="move(i)">
                  {{ p.done.includes(i) ? '✓ ' : '' }}{{ item.title }}
                </button>
              </li>
            </ol>
            <button @click="exportReport(p)">
              {{ t('下载路线与当前记录', 'Download plan and record') }}
            </button>
          </div></template
        ></template
      >
      <template v-if="mode === 'measure'"
        ><p class="notice">
          {{
            buy
              ? t(
                  '正在比较商家候选。每行一个地址，按 A–F 编号。',
                  'Comparing provider targets in A–F order.',
                )
              : t(
                  '正在测实际机器。只填这台机器的授权地址和开放端口。',
                  'Testing the purchased server. Use only its permitted address and open port.',
                )
          }}
        </p>
        <button v-if="buy" @click="create('host', true)">
          {{ t('切到新买的机器', 'Start a purchased server') }}</button
        ><a v-else :href="url('buy')">{{
          t('还没买？去选购档案', 'Still shopping? Open buying file')
        }}</a>
        <Probe :key="idx" :kind="p.kind" :copy="copy" :url="url" />
      </template>
      <template v-if="mode === 'assistant'">
        <label
          >{{ t('现在想做哪一步？', 'Which step are you on?') }}
          <select aria-label="Step" :value="p.cursor" @change="move(Number($event.target.value))">
            <option v-for="(item, i) in q.steps" :key="i" :value="i">
              {{ i + 1 }} · {{ item.title }}
            </option>
          </select></label
        >
        <p>
          {{
            t(
              '只要当前这一步。助手先说明在哪里做、成功时看到什么，再等你反馈。',
              'One action at a time. The assistant explains where to work and what to expect, then waits.',
            )
          }}
        </p>
        <label
          >{{ t('你用哪种方式？', 'How will you work?') }}
          <select v-model="p.mode">
            <option v-for="[id, x, y] in modes" :value="id" :key="id">{{ t(x, y) }}</option>
          </select></label
        >
        <p>
          {{
            p.mode === 'chat'
              ? t(
                  '直接复制给聊天助手。它看不到你的电脑，按提示自己操作。',
                  'Paste into chat. You run each step locally.',
                )
              : p.mode === 'local'
                ? t(
                    '下载 Skill 或复制提示。授权前先看变更范围。密码只在本机输入。',
                    'Download the skill or copy the prompt. Review scope before granting access. Enter passwords locally.',
                  )
                : t(
                    '直接打开操作说明，遇到问题再复制提示。',
                    'Read the instructions and copy a prompt only if needed.',
                  )
          }}
        </p>
        <h3>
          {{ p.help ? t('排查当前困难', 'Troubleshoot') : t('当前任务', 'Current task') }} ·
          {{ s.title }}
        </h3>
        <p v-if="!buy && !p.planned" class="notice">
          {{ t('尚未选路线，先告诉我们你的用途。', 'Choose your needs before handing off.') }}
        </p>
        <a :href="url('plan')">{{ t('选任务或返回进度', 'Choose a task or resume') }} →</a> ·
        <a :href="url(s.page)">{{ t('操作说明', 'Instructions') }}</a>
        <p>
          {{
            t(
              '提示包含当前档案摘要、选购信息和检查结果。发送前检查公开链接及个人信息。请勿提供密码、私钥、二维码。',
              'Review the current summary, product links and observations before sharing. Never send passwords, private keys or QR codes.',
            )
          }}
        </p>
        <button class="primary" :disabled="!buy && !p.planned" @click="copy(handoff(p, en))">
          {{ t('复制这一步给 AI', 'Copy this step for AI') }}
        </button>
        <details>
          <summary>{{ t('查看将发送的内容', 'Review prompt') }}</summary>
          <pre>{{ handoff(p, en) }}</pre>
        </details>
        <a :href="withBase('/deploy-personal-vps.zip')" download
          >{{ t('下载独立 Skill', 'Download standalone skill') }} ↓</a
        ></template
      >
      <template v-if="mode === 'report' || mode === 'measure' || (mode === 'buy' && buy)">
        <h2 id="import">
          {{
            buy ? t('候选测线记录', 'Candidate evidence') : t('这台机器的测量', 'Server measurements')
          }}
        </h2>
        <p>
          {{
            t(
              '选择 measurements.json。实机还可单独导入 server.json。替换前会归档上一份，定时运行期间请用最新文件。请勿选择 private-session.json。',
              'Choose measurements.json. For a server, also import server.json separately. Replacements archive the prior snapshot. Use the latest file. Never select private-session.json.',
            )
          }}
        </p>
        <label
          >{{ t('导入测量', 'Import evidence') }}
          <input class="evidence" type="file" accept=".json" @change="read($event)"
        /></label>
        <label
          >{{ t('本轮网络', 'Network') }}
          <select v-model="p.network" @change="p.status = {}">
            <option value="home">{{ t('宽带', 'Broadband') }}</option>
            <option value="mobile">{{ t('移动网络', 'Cellular') }}</option>
            <option value="office">{{ t('办公网络', 'Office') }}</option>
            <option value="other">{{ t('其他', 'Other') }}</option>
          </select></label
        >
        <details>
          <summary>
            {{
              t(
                '划分三个时段 · 按采样电脑本地时间',
                'Define periods in the sampling computer’s local time',
              )
            }}
            ({{ p.hours.join(' / ') }})
          </summary>
          <p>
            {{
              t(
                '填每段起始小时，到下一段前结束，最后一段到午夜。更早的样本不计覆盖。每段至少要有一次 TCP 成功。',
                'Enter start hours. Each ends at the next start, the last at midnight. Earlier samples are excluded. Each needs a TCP success.',
              )
            }}
          </p>
          <label v-for="(l, i) in labels(en)" :key="l"
            >{{ l }}
            <input
              type="number"
              min="0"
              max="23"
              v-model.number="p.hours[i]"
              @change="delete p.status.peak"
          /></label>
          <p v-if="!validHours(p.hours)" role="alert">
            {{ t('请按升序填写 0–23。', 'Enter increasing hours from 0 to 23.') }}
          </p>
        </details>
        <template v-if="d">
          <p>
            {{ t('完成 / 计划', 'Completed / planned') }} {{ d.runs.length }} / {{ d.plan.length }} ·
            {{ t('错过', 'Missed') }} {{ d.missed.length }} · HTTPS {{ exitText(d.exit, en) }}
          </p>
          <div class="graph" v-for="id in ids" :key="id">
            <strong>{{ id }} · TCP</strong>
            <p>
              {{
                labels(en)
                  .map((l, i) => l + (metrics(p, id).coverage[i] ? ' ✓' : ' —'))
                  .join('　')
              }}
            </p>
            <div class="sample" v-for="r in metrics(p, id).runs" :key="r.at">
              <span>{{ r.at.slice(5, 16).replace('T', ' ') }}</span
              ><meter
                min="0"
                :max="Math.max(1, ...ids.map((k) => metrics(p, k).worst))"
                :value="r.tcp.p95 || 0"
              ></meter
              ><span>{{ r.tcp.p95 ?? '—' }} ms · {{ r.tcp.ok }}/{{ r.tcp.n }}</span
              ><small class="loss"
                >Ping · {{ t('未应答', 'No reply') }}
                {{ r.ping.n ? ((1 - r.ping.ok / r.ping.n) * 100).toFixed(1) + '%' : '—' }} ·
                {{ t('未知', 'Unknown') }} {{ r.ping.unknown }} · TCP {{ t('未知', 'unknown') }}
                {{ r.tcp.unknown }}</small
              >
            </div>
          </div>
          <p>
            {{
              t(
                'Ping 未应答率只计算结果已知的样本。过滤也能导致未应答，请同时看 TCP 和真实网页。',
                'Ping non-response uses known samples only. Filtering can also cause silence. Compare TCP and actual pages.',
              )
            }}
          </p>
          <p>
            {{
              t(
                '条越短，成功连接的 P95 越低。P95 表示约 95% 的成功请求在这个时间内完成。横线表示无结果。右侧是成功数 / 已知次数，失败多时先排查。',
                'Shorter means lower P95. About 95% of successful connections finished within this time. A dash means no result. Check successes / known attempts before comparing.',
              )
            }}
          </p>
          <ul>
            <li v-for="n in findings(d, en)" :key="n">{{ n }}</li>
          </ul>
          <details>
            <summary>{{ t('每轮明细', 'All samples') }}</summary>
            <table>
              <thead>
                <tr>
                  <th v-for="h in headings(en)" :key="h">{{ h }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in rows(d)" :key="i">
                  <td v-for="(x, j) in row" :key="j">{{ x }}</td>
                </tr>
              </tbody>
            </table>
          </details></template
        >
        <a v-if="buy" :href="url('buy#compare')">{{ t('回到套餐对比', 'Compare offers') }} →</a
        ><a v-else-if="mode === 'measure'" :href="url('report')"
          >{{ t('继续验收', 'Continue to checks') }} →</a
        ></template
      >
      <template v-if="mode === 'report'">
        <p v-if="buy" class="notice">{{ v.title }}</p>
        <template v-else>
          <h2>{{ v.title }}</h2>
          <p v-if="v.issues.length" class="advice">
            {{ t('下一步先处理', 'Start here') }} · {{ v.issues[0].text }}
            <a
              :href="url('assistant')"
              @click="reviewReport"
              >{{ t('让 AI 帮我核对', 'Review with AI') }} →</a
            >
          </p>
          <p>
            {{
              t(
                '确认实际服务在服务器本机监听的协议和端口。NAT 请填映射前的内部端口。',
                'Confirm the service transport and local listener. For NAT use the internal port.',
              )
            }}
          </p>
          <label
            >{{ t('监听', 'Listener') }}
            <select v-model="p.transport" @change="delete p.status.ports">
              <option>tcp</option>
              <option>udp</option>
            </select>
            <input
              aria-label="Port"
              type="number"
              min="1"
              max="65535"
              v-model.number="p.port"
              @change="delete p.status.ports"
          /></label>
          <ul class="notice">
            <li v-for="issue in v.issues" :key="issue.text">
              <b>{{ issueNames[issue.level] }}</b> · {{ issue.text }}
            </li>
          </ul>
          <pre>{{ serverText(p.server, en) }}</pre>
          <a href="#server">{{ t('如何生成服务器检查文件', 'How to create server.json') }}</a> ·
          <a :href="withBase('/field-tools.zip')" download>{{ t('工具包', 'Tools') }}</a>
          <h3>{{ t('实际验证后再填写', 'Record actual observations') }}</h3>
          <label class="checkline" v-for="c in q.checks" :key="c.id"
            >{{ c.text
            }}<select :value="p.status[c.id] || 'todo'" @change="p.status[c.id] = $event.target.value">
              <option
                v-for="[id, x, y] in states.filter((z) => z[0] !== 'na' || c.optional)"
                :key="id"
                :value="id"
              >
                {{ t(x, y) }}
              </option>
            </select></label
          >
          <details id="dates">
            <summary>{{ t('退款与续费提醒', 'Refund and renewal reminders') }}</summary>
            <p>
              {{
                t(
                  '填本地日期并导入日历，默认提前三天提醒。请核对商家时区和日历通知权限。网站不会发通知。',
                  'Import into your calendar for a three-day reminder. Check provider time zone and calendar permissions. The site sends no notifications.',
                )
              }}
            </p>
            <label
              v-for="[k, x, y] in [
                ['paidUntil', '退款截止', 'Refund deadline'],
                ['renew', '续费', 'Renewal'],
              ]"
              :key="k"
              >{{ t(x, y) }} <input type="date" v-model="p[k]" /><button
                :disabled="!p[k]"
                @click="calendar(p[k], t(x, y))"
              >
                .ics ↓
              </button></label
            >
          </details>
          <p>
            <strong>{{ v.title }}</strong>
          </p></template
        >
        <button class="primary" @click="exportReport(p)">
          {{ t('下载当前报告', 'Download current report') }} ↓
        </button></template
      >
      <p v-if="mode !== 'plan'">
        <a :href="url('plan')">{{ t('返回我的步骤', 'Resume my steps') }} →</a>
      </p>
    </template>
    <p v-else>{{ t('正在读取本机档案…', 'Loading local records…') }}</p>
  </div>
</template>
