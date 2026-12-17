<script setup>
import StarLink from './StarLink.vue'
import { ref, computed, onMounted, watch, nextTick, inject } from 'vue'
import { useData, withBase } from 'vitepress'
import { fields, states } from '../../route.mjs'
import {
  fresh,
  outcomes,
  usesPhone,
  journey,
  restore,
  transfer,
  archive,
  purchase,
  measurement,
  metrics,
  sampleTarget,
  labels,
  validHours,
  band,
  audit,
} from '../../journey.mjs'
import { cleanServer, serverText, rows, headings, exitText, findings } from '../../evidence.mjs'
import { detail, report, link } from '../../coach.mjs'
import { reportModel, renderReport } from '../../report.mjs'
import reportTemplate from '../../../tools/windows/report.html?raw'
import Assistant from './Assistant.vue'
import Probe from './Probe.vue'
import TermText from './TermText.vue'
import ShareReport from './ShareReport.vue'
const managing = ref(false)
const emit = defineEmits(['topic'])
const props = defineProps({ mode: String }),
  { lang } = useData(),
  en = computed(() => lang.value === 'en'),
  t = (a, b) => (en.value ? b : a)
const url = (id) => withBase('/' + link(id, en.value))
const key = 'vfg.21',
  files = ref([fresh('host')]),
  idx = ref(0),
  exported = ref(false),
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
// Keep navigation in sync when the same measurement tool switches between
// a provider sample and a delivered host. Only the record kind leaves this component.
const guideShopping = inject('guideShopping', null)
if (guideShopping && props.mode === 'measure')
  watch(buy, value => { guideShopping.value = value }, { immediate: true })
const title = (x, i) =>
  (x.kind === 'buy' ? t('选购', 'Shopping') : t('服务器', 'Server')) +
  ' ' +
  files.value.slice(0, i + 1).filter((file) => file.kind === x.kind).length +
  (x.name ? ' · ' + x.name : '')
const tabs = [
  ['buy', '选购', 'Buy'],
  ['measure', '测线', 'Probe'],
  ['plan', '搭建', 'Steps'],
  ['assistant', 'AI 部署', 'AI setup'],
  ['report', '验收', 'Report'],
]
const previousRun = computed(() => {
  const current = JSON.stringify(d.value)
  return p.value.history.find((h) => h.data && JSON.stringify(h.data) !== current)
})
const counts = computed(() => states.map(([id,zh,eng]) => {
  const n = q.value.checks.filter(c => (p.value.status[c.id] || 'todo') === id).length
  return n || id !== 'na' ? t(zh,eng) + ' ' + n : ''
}).filter(Boolean).join(' · '))

// Previewing alternatives must not archive a run or erase its checks.
const draft = ref(null)
const choice = computed(() => draft.value || p.value)
const previewRoute = computed(() => journey(choice.value, en.value))
function previewAnswer(k, value) {
  const next = { ...choice.value, a: { ...choice.value.a } }
  if (k === 'cellular') next.cellular = value
  else {
    next.a[k] = value
    if (k === 'device') next.cellular = value === p.value.a.device ? p.value.cellular : 'unknown'
  }
  draft.value = next
}
function cancelPreview(event) {
  draft.value = null
  editing.value = false
  event.currentTarget.closest('details').open = false
}
const routeSummary = computed(() => fields.filter(([k]) => ['goal','device'].includes(k))
  .map(([k,,,choices]) => choices.find(([id]) => id === choice.value.a[k])[en.value ? 2 : 1]).join(' · '))
const offsets = Array.from({length: 105}, (_, i) => i * 15 - 720).map(minutes =>
  'UTC' + (minutes < 0 ? '-' : '+') + String(Math.floor(Math.abs(minutes)/60)).padStart(2,'0') + ':' + String(Math.abs(minutes)%60).padStart(2,'0'))
const deadline = computed(() => {
  const {paidUntil,refundTime,refundZone} = p.value
  if (!paidUntil || !refundTime || !refundZone) return ''
  return new Date(paidUntil + 'T' + refundTime + refundZone.slice(3)).toLocaleString(en.value ? 'en-US' : 'zh-CN', {dateStyle:'medium',timeStyle:'short'})
})
const ids = computed(() => d.value?.runs[0]?.rows.map((r) => r.target) || [])
const results = computed(() => ids.value.map((id) => ({ id, ...metrics(p.value, id) })))
const worst = computed(() => Math.max(1, ...results.value.map((r) => r.worst)))
function outcomeTone(value) {
  if (value === t('未通过','Failed')) return 'failed'
  if (value === t('自测通过','Reported working') || value === '3 / 3') return 'reported'
  if ([t('已导入','Imported'),t('仅用 Wi-Fi','Wi-Fi only')].includes(value)) return ''
  return 'pending'
}
const issueNames = computed(() => ({
  fail: t('失败', 'Fail'),
  conflict: t('冲突', 'Conflict'),
  open: t('未完成', 'Open'),
  review: t('待复核', 'Review'),
}))
function save() {
  if (!ready.value || !storage.value) return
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
    const query = new URLSearchParams(location.search)
    if (props.mode === 'measure' && query.get('scope') === 'buy' && !buy.value) {
      selectCandidate()
    }
    // Setup and verification need a server record. Keep the shopping file intact.
    if (
      buy.value &&
      (['plan', 'report'].includes(props.mode) ||
        (props.mode === 'measure' && query.get('scope') === 'host'))
    ) {
      selectServer()
    }
    if (props.mode === 'plan' && location.hash === '#preferences') editing.value = true
    ready.value = true
    // Reading the AI prompts before shopping must not create a phantom server.
    if (old?.files?.length || props.mode !== 'assistant') save()
    if (location.hash)
      nextTick(() => {
        const target = document.getElementById(location.hash.slice(1))
        if (target?.tagName === 'DETAILS') target.open = true
        target?.scrollIntoView()
      })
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
watch(p, () => { exported.value = false }, { deep: true })
watch(idx, () => {
  draft.value = null
  if (ready.value && props.mode === 'measure') {
    const target = new URL(location.href)
    target.searchParams.set('scope', p.value.kind)
    history.replaceState(history.state, '', target)
  }
  notice.value = ''
  fallback.value = ''
  editing.value = false
})
function visit(id) {
  save()
  location.href = id === 'buy' ? url('measure') + '?scope=buy' : url(id)
}
const lastServer = computed(() => files.value.findLastIndex((file) => file.kind === 'host'))
function selectCandidate() {
  let i = files.value.findLastIndex(x => x.kind === 'buy')
  if (i < 0) i = files.value.push(fresh()) - 1
  idx.value = i
}
function selectServer() {
  if (lastServer.value < 0) files.value.push(purchase(p.value, ''))
  idx.value = lastServer.value
}
function changeFile(event) {
  idx.value = Number(event.target.value)
  if (buy.value && ['plan', 'report'].includes(props.mode)) visit('buy')
}
function create(kind) {
  const n = fresh(kind)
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
    return true
  } catch {
    fallback.value = str
    notice.value = t('请手动复制下方文字。', 'Copy the text below manually.')
    await nextTick()
    document.querySelector('.guide textarea')?.focus()
    return false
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
      delete current.status.tunnel
      delete current.status.phoneTunnel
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
              '确认编号、目标和网络相符？本次导入 ' +
                next.runs.length +
                ' 轮。旧测量将归档，人工结论须重新核对。',
              'Confirm target order, host and network for ' +
                next.runs.length +
                ' runs. Prior measurements move to history. Recheck manual observations.',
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
function applyRoute() {
  const next = draft.value
  if (!next) return
  const x = p.value
  const changed = Object.keys(x.a).filter(k => x.a[k] !== next.a[k])
  if (!changed.length && x.cellular === next.cellular) return
  archive(x)
  if (changed.length) {
    x.status = {}
    const technical = changed.every(k => ['address', 'udp'].includes(k))
    x.done = technical ? x.done.filter(i => i < 2) : []
    x.cursor = technical ? Math.min(x.cursor, 2) : 0
    x.help = false
    if (changed.includes('goal')) {
      x.transport = next.a.goal === 'apps' ? 'tcp' : 'udp'
      x.port = next.a.goal === 'apps' ? 443 : 51820
    }
    x.a = { ...next.a }
  } else delete x.status.cell
  x.cellular = next.cellular
}
async function move(i, complete = false) {
  const x = p.value
  if (complete && !x.done.includes(x.cursor)) x.done.push(x.cursor)
  while (complete && i < q.value.steps.length - 1 && x.done.includes(i)) i++
  if (x.kind === 'host' && !x.confirmed && i > 1) {
    x.cursor = Math.min(i, q.value.steps.length - 1)
    editing.value = true
    return
  }
  x.cursor = Math.max(0, Math.min(i, q.value.steps.length - 1))
  x.help = false
  await nextTick()
  focus.value?.focus()
  focus.value?.scrollIntoView({ block: 'start' })
}
function listenerChanged(){
  for (const k of ['ports','tunnel','phoneTunnel']) delete p.value.status[k]
}
function help() {
  p.value.help = true
  visit('assistant#resume')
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
function visualReport(x) {
  download('vps-report-' + (idx.value + 1) + '.html', renderReport(reportTemplate, reportModel(x, en.value)), 'text/html;charset=utf-8')
  exported.value = true
}
function exportReport(x) {
  download('vps-report-' + (idx.value + 1) + '.md', report(x, en.value))
  if (x === p.value) exported.value = true
}
function startGuide(confirmed = false) {
  if (confirmed) {
    applyRoute()
    p.value.confirmed = true
    if (usesPhone(p.value) && p.value.cellular === 'wifi' && !p.value.status.cell) p.value.status.cell = 'na'
  }
  draft.value = null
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
  <div class="guide" :class="{ 'ai-page': mode === 'assistant' }">
    <template v-if="ready || mode === 'assistant'">
      <p v-if="legacy && managing" class="quiet">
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
      <template v-if="mode === 'plan'">
        <template v-if="!buy && (!p.planned || editing || (!p.confirmed && p.cursor > 1))">
          <section v-if="!editing" class="task start-task">
            <h2 id="start-checks">{{ t('从哪一步开始？', 'Where do I start?') }}</h2>
            <p>{{ t('只有登录密码？先看下面三种用途。想边做边核对，可以生成清单，逐步检查登录、连接和实际出口。','Only have a server login? Compare the three uses below. For step-by-step help, build a checklist for sign-in, connection and exit checks.') }}</p>
            <div class="actions">
              <button class="primary" @click="startGuide()">{{ t('生成分步清单', 'Build a checklist') }} →</button>
              <a :href="url('first-vps')">{{ t('已有配置，直接连接', 'I have a profile') }} →</a>
            </div>
          </section>
          <details id="preferences" class="preferences" :open="editing || (p.planned && !p.confirmed && p.cursor > 1)">
            <summary>{{ t('按用途和设备预览连接步骤', 'Preview connection steps for my devices') }}</summary>
            <p v-if="p.done.length || Object.keys(p.status).length" class="quiet">
              {{
                t(
                  '可以先试选。确认更换路线后，旧进度归档，手动检查需要重做。',
                  'Preview freely. Confirming a different route archives progress and resets manual checks.',
                )
              }}
            </p>
            <fieldset
              v-for="[k, x, y, opts] in fields.filter(
                ([k]) => ['stage','goal','device'].includes(k),
              )"
              :key="k"
            >
              <legend>{{ t(x, y) }}</legend>
              <label
                v-for="[id, c, e] in opts.filter(([id]) => id !== 'buy')"
                :key="id"
                :class="{ selected: choice.a[k] === id }"
                ><input
                  type="radio"
                  :name="k"
                  :value="id"
                  :checked="choice.a[k] === id"
                  @change="previewAnswer(k, id)"
                />{{ t(c, e) }}</label
              >
            </fieldset>
            <label v-if="usesPhone(choice)" class="cell-goal">
              {{ t('出门时也要能用吗？', 'Do you need this away from Wi-Fi?') }}
              <select name="cellular" :value="choice.cellular" @change="previewAnswer('cellular', $event.target.value)">
                <option value="unknown">{{ t('还不确定，保留手机流量测试', 'Unsure, keep the mobile data test') }}</option>
                <option value="required">{{ t('需要使用 4G / 5G', 'Yes, on 4G / 5G') }}</option>
                <option value="wifi">{{ t('只需要 Wi-Fi', 'Wi-Fi only') }}</option>
              </select>
            </label>
            <details class="advanced">
              <summary>
                {{ t('需要备用连接或有特殊网络要求？', 'Backup and network options') }}
              </summary>
              <p>{{ t('不清楚就跳过。需要备用连接时，步骤里会加上切换和恢复测试。', 'Skip if unsure. Choosing a backup adds failover and recovery checks.') }}</p>
              <label
                v-for="[k, x, y, opts] in fields.filter(([k]) => ['address','udp','backup','exit'].includes(k) && (k !== 'exit' || choice.a.goal !== 'lan'))"
                :key="k"
                >{{ t(x, y) }}
                <select :name="k" :value="choice.a[k]" @change="previewAnswer(k, $event.target.value)">
                  <option v-for="[id, c, e] in opts" :key="id" :value="id">{{ t(c, e) }}</option>
                </select></label
              >
            </details>
            <p class="choice-summary" aria-live="polite">
              {{ routeSummary }}<br>
              <strong>{{ previewRoute.title }}</strong> · {{ previewRoute.checks.length }} {{ t('项检查', 'checks') }}
              <template v-if="choice.a.stage === 'existing'"><br>{{ t('保留现有服务，先备份再试装。', 'Back up existing services before a separate trial.') }}</template>
              <template v-if="usesPhone(choice)"><br>{{ choice.cellular === 'wifi' ? t('只检查 Wi-Fi。', 'Wi-Fi only.') : t('分别测试 Wi-Fi 和手机流量。', 'Test Wi-Fi and mobile data separately.') }}</template>
            </p>
            <button class="primary confirm-route" @click="startGuide(true)">
              {{ t('按此路线开始', 'Use these steps') }} →
            </button>
            <button type="button" class="cancel-route" @click="cancelPreview">{{ t('取消', 'Cancel') }}</button>
          </details></template
        >
        <template v-else>
          <p v-if="!buy && s.page === 'measure'">
            {{
              t(
                '刚买到？先在面板找到已经开放的端口，例如实际 SSH 端口。还没安装服务时，443 可能没开。先记下退款日期。',
                'Just bought it? Find an already open port such as the actual SSH port. Port 443 may be closed before setup. Record the refund deadline.',
              )
            }}
            <a :href="url('report#dates')">{{ t('设日历提醒', 'Calendar reminders') }}</a>
          </p>
          <div ref="focus" class="stepfocus" tabindex="-1">
            <div class="kicker">{{ p.confirmed ? q.title : t('准备工作', 'Getting ready') }} · {{ t('任务', 'Task') }} {{ p.cursor + 1 }} / {{ q.steps.length }}</div>
            <progress
              :aria-label="t('已完成的步骤', 'Completed steps')"
              :max="q.steps.length"
              :value="p.done.length"
            ></progress>
            <div class="task">
              <small>{{ u.where }}</small>
              <h2 id="current-step">{{ s.title }}</h2>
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
                ><a :href="url('assistant#resume')"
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
                  '路线条件仍待核对。勾选只记进度，不代表验收。确认条件后点「调整连接步骤」。',
                  'Prerequisites remain open. Progress ticks are separate from evidence. Update your answers when known.',
                )
              }}
            </p>
            <button class="edit-route" @click="editing = true">{{ t('调整连接步骤', 'Adjust my steps') }}</button>
            <ol class="pathlist">
              <li v-for="(item, i) in p.confirmed || buy ? q.steps : q.steps.slice(0, 2)" :key="i">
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
        ><p class="scope-note">
          <TermText
            :text="
              buy
                ? t(
                    '买前比较 VPS，请先问商家要获准测试的 IP 地址和端口。多个套餐按 A、B 的顺序每行填一个。',
                    'To compare VPS plans, ask the provider for an approved IP address and port. Enter one per line in A–F order.',
                  )
                : t(
                    '已买好 VPS？在商家面板找到 IP 和实际的 SSH 端口。新机还没装网站时，443 端口可能没有开放。',
                    'Use the IP and actual SSH port from your provider. Port 443 may be closed on a new server.',
                  )
            "
          />
        </p>
        <button v-if="buy" class="switch-server" @click="selectServer">
          {{ t('改测已买的服务器', 'Test my server instead') }}</button
        ><a v-else :href="url('measure') + '?scope=buy'" @click.prevent="selectCandidate">{{
          t('还没买？切换到买前测线', 'Still shopping? Test a provider sample')
        }}</a>
        <Probe :key="idx" :kind="p.kind" :copy="copy" :url="url" />
      </template>
      <Assistant
        @topic="emit('topic', $event)"
        :loaded="ready"
        v-if="mode === 'assistant'"
        :key="String(ready) + idx"
        :p="p"
        :name="title(p, idx)"
        :en="en"
        :url="url"
        :has-record="p.buy.offers.some(o => o.price || o.renew) || p.planned || !!p.data || !!p.server || !!p.name || p.done.length > 0"
      />
      <section class="task" v-if="mode === 'report' && !buy" aria-live="polite">
        <template v-if="!p.planned && !d && !p.server && !Object.keys(p.status).length">
          <strong>{{ t('报告里会有什么？', 'What goes into the report?') }}</strong>
          <p>
            {{
              t(
                '报告会列出通过、失败和还没测的项目。比如电脑能打开网页，手机还没试，就先记电脑这一项。',
                'The report separates passed, failed and untested checks. If a page loaded on your computer but you haven’t tried your phone, record just the computer result.',
              )
            }}
          </p>
          <div class="actions">
            <a href="#checks">{{ t('记录实测结果', 'Record a result') }} ↓</a>
            <a :href="url('acceptance')">{{ t('还没试？先检查网页', 'Check a web page first') }} →</a>
          </div>
        </template>
        <template v-else>
          <strong class="result-title" :class="v.level">{{ v.title }}</strong>
          <dl class="v5-results">
            <div v-for="[name,value] in outcomes(p,en)" :key="name"><dt>{{name}}</dt><dd :class="outcomeTone(value)">{{value}}</dd></div>
          </dl>
          <p v-if="v.issues.length">{{ issueNames[v.issues[0].level] }} · {{ v.issues[0].text }}</p>
          <a v-if="!p.confirmed" :href="url('plan') + '#preferences'"
            >{{ t('确认设备和用途', 'Confirm devices and goal') }} →</a
          >
          <a v-else-if="!d" :href="url('measure')">{{ t('安排测线', 'Schedule tests') }} →</a>
          <a v-else href="#checks">{{ t('查看核对项', 'Review checks') }} →</a>
        </template>
      </section>
      <ShareReport v-if="mode === 'report' && !buy" :p="p" :en="en" />
      <template v-if="mode === 'report' || mode === 'measure'">
        <details id="import" class="record-tool">
          <summary>{{ mode === 'report' ? t('用检测文件补充报告', 'Add test files to the report') : t('导入测线文件，看各时段成功率', 'Import tests to compare times of day') }}</summary>
          <p>
            {{
              t(
                '打开测线工具生成的结果文件夹，选 measurements.json。private-session.json 含地址，只留在本机续测。',
                'Choose measurements.json from your results folder. Keep private-session.json on your own device. It contains addresses.',
              )
            }}
          </p>
          <label
            >{{ t('导入测量', 'Import evidence') }}
            <input class="evidence" type="file" accept=".json" @change="read($event)"
          /></label>
          <p class="quiet">
            {{
              t(
                '请选最新文件。替换时会保存上一份。',
                'Use the latest file. The previous version is archived.',
              )
            }}
            <span v-if="!buy">{{
              t(
                '还可以单独导入服务器检查文件 server.json。',
                'You can also import server.json separately.',
              )
            }}</span>
          </p>
        </details>
        <details v-if="d">
          <summary>
            {{
              t(
                '调整图表的时段 · 按采样电脑本地时间',
                'Change chart periods in the sampling computer’s local time',
              )
            }}
            ({{ p.hours.join(' / ') }})
          </summary>
          <p>
            {{
              t(
                '填每段起始小时，到下一段前结束，最后一段到午夜。更早的样本不计覆盖。每段至少 30 次已知结果才用于初筛。',
                'Enter start hours. Each ends at the next start, the last at midnight. Earlier samples are excluded. Screening requires at least 30 known trials per window.',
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
          <section class="coverage" v-for="r in results" :key="r.id">
            <strong
              >{{ r.id }} ·
              {{ t('各时段 TCP 成功次数', 'Successful TCP trials per window') }}</strong
            >
            <div class="win" v-for="(w, i) in r.windows" :key="i">
              <span>{{ labels(en)[i] }}</span>
              <i
                :style="{
                  '--ok': (w.n ? (100 * w.ok) / w.n : 0) + '%',
                  '--tail': w.n ? '#ff936c' : 'var(--vp-c-divider)',
                }"
              ></i>
              <b>{{ w.n ? w.ok + '/' + w.n : '—' }}</b>
              <small v-if="w.unknown">{{ w.unknown }} {{ t('未知', 'unknown') }}</small>
            </div>
            <p v-if="r.thin" class="quiet">
              {{
                t(
                  '部分时段少于 ' + sampleTarget + ' 次，先补测。这个数量仅用于初筛。',
                  'Some windows have fewer than ' +
                    sampleTarget +
                    ' trials. Retest before screening.',
                )
              }}
            </p>
          </section>
          <details v-if="previousRun">
            <summary>
              {{ t('上次测量 · 单独查看', 'Previous measurements · kept separate') }}
            </summary>
            <p>
              {{ previousRun.savedAt }} ·
              {{ previousRun.hours.join(' / ') }}
            </p>
            <p v-for="row in previousRun.data.runs[0]?.rows" :key="row.target">
              {{ row.target }} ·
              {{
                metrics(previousRun, row.target)
                  .windows.map((w, i) => labels(en)[i] + ' ' + (w.n ? w.ok + '/' + w.n : '—'))
                  .join(' · ')
              }}
            </p>
          </details>
          <p>
            {{ t('完成 / 计划', 'Completed / planned') }} {{ d.runs.length }} /
            {{ d.plan.length }} · {{ t('错过', 'Missed') }} {{ d.missed.length }} · HTTPS
            {{ exitText(d.exit, en) }}
          </p>
          <div class="graph" v-for="{ id, runs, coverage } in results" :key="id">
            <strong>{{ id }} · TCP</strong>
            <p>
              {{
                labels(en)
                  .map((l, i) => l + (coverage[i] ? ' ✓' : ' —'))
                  .join('　')
              }}
            </p>
            <div class="sample" v-for="(r, i) in runs" :key="i">
              <span>{{ r.at.slice(5, 16).replace('T', ' ') }}</span
              ><meter min="0" :max="worst" :value="r.tcp.p95 || 0"></meter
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
        <a v-if="buy" :href="url('buy#compare')">{{ t('核对续费和退款', 'Check renewal and refund terms') }} →</a
        ><a v-else-if="mode === 'measure'" :href="url('report')"
          >{{ t('继续验收', 'Continue to checks') }} →</a
        ></template
      >
      <template v-if="mode === 'report'">
        <p v-if="buy" class="notice">{{ v.title }}</p>
        <template v-else>
          <h2 id="review-results">{{ t('我的验收结果', 'My results') }}</h2>
          <p v-if="v.issues.length && (d || p.server || p.planned || Object.keys(p.status).length)" class="advice">
            {{ t('下一步先处理', 'Start here') }} · {{ v.issues[0].text }}
            <a :href="url('assistant#resume')" @click="reviewReport"
              >{{ t('让 AI 帮我核对', 'Review with AI') }} →</a
            >
          </p>
          <details v-if="p.server" class="record-tool listener">
            <summary>{{ t('核对服务器是否在正确的端口接收连接', 'Check the service port against server.json') }} · {{ p.transport.toUpperCase() }} {{ p.port }}</summary>
            <p>
              {{
                t(
                  '确认实际服务在服务器本机监听的协议和端口。NAT 请填映射前的内部端口。',
                  'Confirm the service transport and local listener. For NAT use the internal port.',
                )
              }}
            </p>
            <p class="route-note" v-if="p.confirmed && p.a.goal !== 'apps'">{{t('WireGuard 使用 UDP。按实际配置填写本机端口，不能照抄测线的 TCP 端口。','Use the UDP port configured for WireGuard. The TCP probe tests a separate connection.')}}</p>
            <label
              >{{ t('服务监听', 'Service listener') }}
              <select v-model="p.transport" @change="listenerChanged">
                <option>tcp</option>
                <option>udp</option>
              </select>
              <input
                aria-label="Port"
                type="number"
                min="1"
                max="65535"
                v-model.number="p.port"
                @change="listenerChanged"
            /></label>
            <pre>{{ serverText(p.server, en) }}</pre>
          </details>
          <details v-if="v.issues.length && (p.server || d || Object.keys(p.status).length)">
            <summary>{{ t('全部待处理项', 'All pending items') }} · {{ v.issues.length }}</summary>
            <ul class="notice">
              <li v-for="issue in v.issues" :key="issue.text">
                <b>{{ issueNames[issue.level] }}</b> · {{ issue.text }}
              </li>
            </ul>
          </details>
          <details id="checks" class="record-tool">
            <summary>{{ t('记录实测结果，更新下方报告', 'Record your checks to update the report') }}</summary>
            <p>{{ t('只选亲自试过的项目。没有测过就留在“未测”。', 'Choose only what you have verified. Leave everything else untested.') }}</p>
            <p class="check-count" aria-live="polite">{{ counts }}</p>
            <label class="checkline" v-for="c in q.checks" :key="c.id"
              >{{ c.text
              }}<select
                :value="p.status[c.id] || 'todo'"
                @change="p.status[c.id] = $event.target.value"
              >
                <option
                  v-for="[id, x, y] in states.filter((z) => z[0] !== 'na' || c.optional)"
                  :key="id"
                  :value="id"
                >
                  {{ t(x, y) }}
                </option>
              </select></label
            >
          </details>
          <p class="quiet">
            <a href="#server">{{ t('如何生成服务器检查文件', 'How to create server.json') }}</a> ·
            <a :href="withBase('/field-tools.zip')" download>{{ t('工具包', 'Tools') }}</a>
          </p>
          <details id="dates">
            <summary>{{ t('生成退款或续费日历提醒', 'Create refund or renewal calendar reminders') }}</summary>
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
            <template v-if="p.paidUntil">
              <label>{{ t('商家截止时间', 'Merchant cutoff') }} <input type="time" v-model="p.refundTime"></label>
              <label>{{ t('截止当天的时区', 'UTC offset on that date') }}
                <select v-model="p.refundZone"><option value="">{{ t('待核对', 'Check with provider') }}</option><option v-for="zone in offsets" :key="zone">{{zone}}</option></select>
              </label>
              <p v-if="deadline">{{t('换算到本机时间', 'On this device')}} · {{deadline}}</p>
              <p>{{t('日历文件只提醒日期。按换算后的截止时刻，选一个来得及复测的晚高峰。','The calendar reminder is date-only. Choose an evening you can retest before the local cutoff.')}}</p>
            </template>
          </details>
          <p>
            <strong>{{ v.title }}</strong>
          </p></template
        >
        <button class="primary offline-report" @click="visualReport(p)">
          {{ buy ? t('下载对比图表', 'Download comparison') : t('下载验收报告', 'Download report') }} · HTML ↓
        </button>
        <button class="markdown-report" @click="exportReport(p)">{{ t('文字版', 'Text version') }} · Markdown ↓</button>
        <p class="quiet">{{ t('双击 HTML 文件可离线阅读、切换语言或打印为 PDF。报告包含检测时间和端口，请私下保存。','Open the HTML file offline to change language or print to PDF. Keep it private. It includes test times and ports.') }}</p>
        <StarLink v-if="exported && !buy" context="report" /></template
      >
      <p v-if="mode === 'measure' && buy">
        <a :href="url('unbox')">{{ t('已买好？先登录', 'Already bought? Sign in') }} →</a>
      </p>
      <p v-else-if="mode === 'measure' || mode === 'report'">
        <a :href="url('plan')">{{ t('返回我的步骤', 'Resume my steps') }} →</a>
      </p>
    </template>
    <p
      v-else
      :id="['measure', 'report'].includes(mode) ? 'import' : undefined"
      role="status"
    >
      {{ t('正在加载…', 'Loading…') }}
    </p>
    <details v-if="ready" class="filebar" @toggle="managing = $event.target.open">
      <summary>
        {{ t('管理进度与备份', 'Manage progress and backups')
        }}<span v-if="files.length > 1 || p.name">{{ title(p, idx) }}</span>
      </summary>
      <small>{{
        t(
          '仅在当前浏览器保存。请勿填写密码、私钥、订阅或私人链接。',
          'Saved in this browser. Never enter passwords, private keys, subscriptions or private links.',
        )
      }}</small>
      <label v-if="files.length > 1">
        {{ t('切换档案', 'Switch file') }}
        <select :value="idx" @change="changeFile">
          <option v-for="(x, i) in files" :value="i" :key="i">{{ title(x, i) }}</option>
        </select></label
      >
      <div class="transfer-tools">
        <p>
          {{
            t(
              '进度仅存本浏览器。单独开一个标签页操作。换设备时私下传递档案，导入会建立副本，不合并。手机测完再导回电脑，选最新副本继续。',
              'Use one tab. Progress stays in this browser. Transfer privately. Import creates a separate copy. After phone checks, bring the latest copy back to your computer.',
            )
          }}
        </p>
        <label v-if="files.length > 1 || p.name">
          {{ t('给档案取名，方便区分多台机器。勿填密码或地址', 'Name this file to tell servers apart. No addresses or passwords') }}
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
          <button @click="create('buy')">{{ t('另一组买前测线', 'New pre-purchase test') }}</button
          ><button @click="create('host')">{{ t('另一台机器', 'New server') }}</button
          ><button @click="remove">{{ t('删除当前档案', 'Delete this file') }}</button>
        </div>
      </div>
    </details>
    <nav
      :aria-label="t('常用工具', 'Tools')"
      v-show="managing"
      class="trail"
    >
      <a
        v-for="[id, x, y] in tabs"
        :key="id"
        :aria-current="mode === id ? 'page' : undefined"
        :href="url(id)"
        >{{ t(x, y) }}</a
      >
    </nav>
  </div>
</template>
