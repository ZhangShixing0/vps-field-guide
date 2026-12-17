<script setup>
import StarLink from './StarLink.vue'
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import { withBase } from 'vitepress'
import { resolveIssue } from '../../../knowledge/routes.mjs'
import { repo } from '../../catalog.mjs'
import { message, topics, profiles } from '../../assistant.mjs'
import { journey } from '../../journey.mjs'
const emit = defineEmits(['topic'])
const props = defineProps(['p', 'en', 'url', 'name', 'hasRecord', 'loaded'])
const t = (a, b) => (props.en ? b : a)
const topic = ref('quick'),
  profile = ref('setup'),
  task = ref(props.p.cursor),
  symptom = ref('')
watch([topic, profile], ([value, preset]) => {
  emit('topic', value === 'new' && preset !== 'setup' ? preset : value)
}, { immediate: true })
const issueId = ref(''),
  resultKey = ref('')
const problem = computed(() =>
  topic.value === 'fix' ? resolveIssue(issueId.value, resultKey.value, props.en) : null,
)
const manual = ref(false),
  copied = ref(false),
  pending = ref(false)
const area = ref(null),
  skill = ref(null),
  result = ref(null)
const steps = computed(() => journey(props.p, props.en).steps)
const resume = computed(() => topic.value === 'resume')
const prompt = computed(() =>
  message(
    {
      topic: topic.value,
      profile: profile.value,
      project: props.p,
      task: task.value,
      symptom: symptom.value,
      issueId: issueId.value,
      resultKey: resultKey.value,
    },
    props.en,
  ),
)

const choices = computed(() => [
  ['quick', t('从哪开始', 'Start here'), t('开始', 'Start')],
  ['buy', t('还没买', 'Shopping'), t('选购', 'Buy')],
  ['new', t('刚买好 VPS', 'New VPS'), t('新机', 'New VPS')],
  ['verify', t('验收', 'Verify'), t('验收', 'Verify')],
  ['monitor', t('监控', 'Monitor'), t('监控', 'Monitor')],
  ['fix', t('排查故障', 'Troubleshoot'), t('排障', 'Fix')],
  ['week', t('首周观察', 'First week'), t('首周', 'Week 1')],
])
const sources = computed(() => {
  const list = {
    monitor: ['komari', t('长期监控', 'Monitoring'), t('七天后该保留哪些提醒？', 'Which alerts should stay on?')],
    ip: ['ip-check', t('核对出口属性', 'Compare IP records'), t('两个库的标签不同，怎么判断？', 'What if providers disagree?')],
    week: ['week', t('首周观察', 'First-week checks'), t('晚高峰卡顿时，先看哪几个数字？', 'Which numbers help explain evening stalls?')],
    terminal: ['global-ip-leak#terminal', t('终端返回 403', 'Terminal returns 403'), t('分开核对应用路径与权限。', 'Check app routing and permissions separately.')],
    buy: [
      'buy',
      t('选购 VPS', 'Choosing a VPS'),
      t('首年便宜，续费会超预算吗？', 'Check the cost after the first year.'),
    ],
    unbox: [
      'unbox',
      t('第一次登录', 'First login'),
      t('电脑连不上时，怎样从网页登录？', 'Keep a way back in if sign-in fails.'),
    ],
    plan: [
      'plan',
      t('选择搭建路线', 'Choosing a setup'),
      t('只让部分应用连接，还是整台设备？', 'A few apps or the whole device?'),
    ],
    measure: [
      'measure',
      t('定时测线', 'Peak-hour tests'),
      t('看看下午和晚上哪个时段容易掉线。', 'Compare off-peak and evening results.'),
    ],
    report: [
      'acceptance',
      t('搭好后怎么验收', 'Verifying the result'),
      t('检查网页出口、掉线和恢复。', 'Test your exit IP and recovery.'),
    ],
    diagnose: [
      'diagnose',
      t('按症状排查', 'Troubleshooting'),
      t('区分网站、设备和网络问题。', 'Is it the website, your device or the network?'),
    ],
    faq: [
      'faq',
      t('常见问题 24 问', '24 common questions'),
      t('从实际看到的错误开始查。', 'Look up the symptom you can observe.'),
    ],
    guide: [
      'beginner-walkthrough',
      t('从买机到验收', 'The full walkthrough'),
      t('先看清哪些步骤跟你有关。', 'See which steps apply to you.'),
    ],
  }
  const key = resume.value
    ? props.p.kind === 'buy'
      ? 'buy'
      : props.p.help
        ? 'fix'
        : 'new'
    : topic.value
  const ids = {
    buy: ['buy', 'measure', 'guide'],
    fix: ['diagnose', 'faq', 'report'],
    new: ['unbox', 'plan', 'report'],
    week: ['week', 'ip', 'monitor'],
    monitor: ['monitor','week','measure'],
    verify: ['report','ip','plan'],
    quick: ['guide', 'buy', 'plan'],
  }[key]
  if (problem.value)
    return [
      [problem.value.id, problem.value.title, problem.value.answer],
      list.diagnose,
      list.report,
    ]
  if (key === 'new' && profile.value === 'audit') return [list.unbox, list.report, list.measure]
  if (key === 'fix' && symptom.value === 'terminal') return [list.terminal, list.diagnose, list.report]
  return ids.map((id) => list[id])
})
const lesson = computed(() => {
  if (topic.value === 'monitor') return ['komari', t('看懂第一轮', 'Read the first sample'), t('示例不会连接你的服务器。电脑休眠时没有记录。','The demo never contacts your server. Sleep leaves gaps.')]
  if (topic.value === 'verify') return ['report', t('验收记录', 'Record your checks'), t('只填实际试过的项目。','Only record checks you actually performed.')]
  if (topic.value === 'week')
    return ['week', t('测多久？', 'How long?'), t('退款期不足七天，先看今晚。电脑休眠留下的空档单独算。', 'Review tonight if the refund window is short. Sleep gaps count separately.')]
  if (topic.value === 'new' && profile.value === 'audit')
    return ['unbox', t('只检查，不修改', 'Inspect only'), t('先确认有办法重新登录。指令到风险清单为止。', 'Check recovery first. Stop after the risk review.')]
  if (problem.value)
    return [problem.value.read, t('参考手册', 'Read the guide'), problem.value.limit]
  if (topic.value === 'buy' || (resume.value && props.p.kind === 'buy'))
    return [
      'measure',
      t('测线笔记', 'Field notes'),
      t(
        '白天测得快，晚上也可能掉线。买前测商家给的地址，拿到机器后还要在退款期内再测。',
        'A fast daytime test can miss evening failures. Test the delivered VPS again before the refund window closes.',
      ),
    ]
  if (topic.value === 'fix' || (resume.value && props.p.help))
    return [
      'cases#racknerd',
      t('RackNerd 实录', 'RackNerd field notes'),
      t(
        '电脑连不上，手机流量却能用。我们同时换了设备和网络，所以还不能确定原因。下次先用同一部手机换网络。',
        'The laptop failed on Wi-Fi while the phone worked on mobile data. Two things changed, so we needed a comparison on the same device.',
      ),
    ]
  return [
    'cases#udp',
    t('QQG 实录', 'QQG field notes'),
    t(
      '同一台 VPS，一个入口能打开网页，另一个却一直超时。先在自己的手机和电脑上试通，再决定要不要加备用。',
      'On one VPS, one connection worked while another timed out. Try the first connection on your own devices before adding a backup.',
    ),
  ]
})
// Keep the full prompt selectable. Only known public references become links.
const parts = computed(() =>
  prompt.value
    .split(
      /(https:\/\/github\.com\/ZhangShixing0\/vps-field-guide|AI-START-HERE\.md|\n\n|^[1-4]\. )/gm,
    )
    .map((text) => ({
      text,
      href: text === repo ? repo : text === 'AI-START-HERE.md' ? repo + '/blob/main/' + text : null,
      number: /^[1-4]\. $/.test(text),
    })),
)
watch(prompt, () => {
  manual.value = false
  copied.value = false
})
function resumeNow() {
  if (!props.hasRecord) return
  topic.value = 'resume'
  task.value = props.p.cursor
}
async function confirmCopy() {
  manual.value = false
  copied.value = true
  await nextTick()
  result.value?.scrollIntoView({ block: 'nearest' })
}
async function copy() {
  if (pending.value || !props.loaded) return
  const value = prompt.value
  pending.value = true
  try {
    await navigator.clipboard.writeText(value)
    if (value === prompt.value) await confirmCopy()
  } catch {
    if (value !== prompt.value) return
    copied.value = false
    manual.value = true
    await nextTick()
    area.value?.focus()
    area.value?.select()
  } finally {
    pending.value = false
  }
}
onMounted(async () => {
  if (!props.loaded) return
  const query = new URLSearchParams(location.search),
    stage = query.get('stage')
  if (location.hash === '#resume') {
    if (props.hasRecord) resumeNow()
    else topic.value = 'quick'
  } else if (topics.includes(stage)) topic.value = stage
  if (stage === 'new' && profiles.includes(query.get('profile'))) profile.value = query.get('profile')
  if (location.hash === '#week') topic.value = 'week'
  if (location.hash === '#audit') { topic.value = 'new'; profile.value = 'audit' }
  if (location.hash === '#terminal') {
    topic.value = 'fix'
    symptom.value = 'terminal'
  }
  if (stage === 'fix') {
    symptom.value = query.get('symptom')
    issueId.value = query.get('issue')
    resultKey.value = query.get('result')
  }
  if (location.hash === '#skill') {
    skill.value.open = true
    await nextTick()
    skill.value.querySelector('summary').focus()
    skill.value.scrollIntoView({ block: 'center' })
  }
})
</script>
<template>
  <section class="coach">
    <div class="ac-topics" role="group" :aria-label="t('从哪一步开始', 'Starting point')">
      <button
        v-for="[k, label, short] in choices"
        :key="k"
        :data-choice="k"
        :disabled="!loaded"
        :aria-pressed="topic === k"
        @click="topic = k"
      >
        <span class="ac-wide">{{ label }}</span><span class="ac-short">{{ short }}</span>
      </button>
      <button
        v-if="hasRecord"
        class="ac-resume"
        :disabled="!loaded"
        :aria-pressed="resume"
        @click="resumeNow"
      >
        {{ t('继续上次的步骤', 'Resume from notes') }}
      </button>
    </div>
    <div class="ac-layout">
      <div class="ac-main">
        <label v-if="topic === 'new'" class="ac-profile">
          {{ t('按服务器情况调整指令', 'Adapt the prompt to your server') }}
          <select v-model="profile" :disabled="!loaded" data-profile>
            <option value="setup">{{ t('新机，想从头搭好', 'New server · full setup') }}</option>
            <option value="audit">{{ t('先验机，不做改动', 'Read-only inspection') }}</option>
            <option value="small">{{ t('内存小或硬盘小', 'Limited memory or disk') }}</option>
            <option value="docker">{{ t('已有 Docker 服务', 'Already running Docker') }}</option>
          </select>
        </label>
        <div v-if="problem" class="ac-record">
          <strong>{{ problem.title }} · {{ problem.answer }}</strong
          ><a :href="url(problem.id)">{{ t('重新选择结果', 'Change result') }} →</a>
        </div>
        <div v-else-if="topic === 'fix'" class="ac-record">
          <button class="ac-terminal" :aria-pressed="symptom === 'terminal'"
            @click="symptom = symptom === 'terminal' ? '' : 'terminal'">
            {{ t('网页能打开，终端报 403', 'Browser works, terminal gets 403') }}
          </button>
          <a :href="url('diagnose')"
            >{{
              t('选一个症状，把排查结果带进指令', 'Include a symptom and your observations')
            }}
            →</a
          >
        </div>
        <div v-if="resume" class="ac-record">
          <label
            >{{ name
            }}<select v-model.number="task" :aria-label="t('选择要 AI 帮忙的步骤', 'Choose a step for the prompt')" data-step>
              <option v-for="(s, i) in steps" :key="i" :value="i">
                {{ i + 1 }} · {{ s.title }}
              </option>
            </select></label
          >
          <a :href="url(steps[task].page)">{{ t('查看这一步', 'Read this step') }} →</a>
          <p>
            {{
              t(
                '本次指令包含你的记录。发送前，请核对地区、链接、端口和检查结果。',
                'This prompt includes your notes. Review locations, links, ports and results before sending.',
              )
            }}
          </p>
        </div>
        <section class="ac-paper" aria-labelledby="ac-title">
          <div class="ac-toolbar">
            <h2 id="ac-title">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 3H5v18h14V8l-5-5v5h5M9 12h6m-6 4h4" />
              </svg>
              {{ t('指令预览', 'Prompt preview') }}
            </h2>
            <button class="ac-copy" :disabled="!loaded || pending" @click="copy">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="copied ? 'm4 12 5 5 11-11' : 'M8 8h12v13H8z M15 5V3H3v13h2'" />
              </svg>
              {{ copied ? t('已复制', 'Copied') : t('复制指令', 'Copy prompt') }}
            </button>
          </div>
          <div ref="result" aria-live="polite">
            <div v-if="copied" class="ac-example">
              <strong>{{
                t('现在打开新对话，粘贴并发送。', 'Paste it into a new chat and send.')
              }}</strong>
              <span
                >{{
                  t(
                    '先看 AI 引用了哪一节。它读不到仓库时，可以附上',
                    'Check which chapter your AI used. If it cannot open GitHub, attach the ',
                  )
                }}<a
                  :href="withBase(en ? '/field-guide.en.txt' : '/field-guide.zh.txt')"
                  download
                  >{{ t('手册文本', 'guide text') }}</a
                >{{ en ? '.' : '。' }}</span
              >
              <StarLink context="prompt" />
            </div>
          </div>
          <div v-if="manual" class="ac-manual">
            <div role="alert">
              {{
                t(
                  '浏览器不允许自动复制，请手动复制下方全文。',
                  'Your browser blocked copying. Select and copy the text below.',
                )
              }}
              <button @click="confirmCopy">{{ t('已手动复制', 'I copied it') }}</button>
            </div>
            <textarea
              ref="area"
              readonly
              rows="10"
              :aria-label="t('手动复制指令', 'Copy the prompt manually')"
              :value="prompt"
              @focus="$event.target.select()"
            ></textarea>
          </div>
          <pre
            v-else
            class="ac-text"
            tabindex="0"
            aria-live="polite"
            aria-atomic="true"
          ><template v-for="(part,i) in parts" :key="i"><a v-if="part.href" :href="part.href" target="_blank" rel="noopener noreferrer">{{part.text}}</a><span v-else-if="part.text==='\n\n'" class="ac-gap">{{part.text}}</span><b v-else-if="part.number">{{part.text}}</b><template v-else>{{part.text}}</template></template></pre>
        </section>
        <p class="ac-note">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6z M8 12l3 3 5-6" /></svg
          >{{
            t(
              '复制后要自己发送。遇到密码、密钥或二维码，只在自己的设备上操作。',
              'Send the prompt yourself. Keep passwords, keys and QR codes on your own device.',
            )
          }}
        </p>
      </div>
      <aside class="ac-notes">
        <h2 id="reply">{{ t('发给 AI 后，怎样继续？', 'What should I do with the reply?') }}</h2>
        <p>{{ t('先看它有没有说清楚在哪台设备操作、这一步会改变什么、做完看到什么。一次只做一步。', 'Check which device to use, what will change and how to tell if it worked. Try one step at a time.') }}</p>
        <p>{{ t('比如卡在登录时，可以回复「我在 Windows 终端看到 Permission denied (publickey)，商家控制台还能进。下一步怎么检查用户名？」报错原文很有用，删掉地址和账号即可。', 'For a login problem, try “Windows Terminal says Permission denied (publickey). The provider console still works. How can I check the username?” Keep the error text, removing names and addresses.') }}</p>
        <h2 id="sources">{{ t('手册里的相关章节', 'Inside the guide') }}</h2>
        <a v-for="([id, title, hint], i) in sources" :key="id" :href="url(id)" class="ac-source">
          <span aria-hidden="true">{{ '0' + (i + 1) }}</span>
          <span
            ><strong>{{ title }}</strong
            ><small>{{ hint }}</small></span
          >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </a>
        <a class="ac-field" :href="url(lesson[0])">
          <strong>{{ lesson[1] }} <span aria-hidden="true">→</span></strong>
          <span>{{ lesson[2] }}</span>
        </a>
        <a v-if="topic === 'week'" class="ac-field" :href="url('komari')">
          <strong>{{ t('搭建私人监控面板', 'Build a private dashboard') }} →</strong>
          <span>{{ t('预览三网延迟、节点出口和本机提醒。','Preview carrier latency, node exits and local alerts.') }}</span>
        </a>
        <div class="ac-down">
          <h3>{{ t('AI 打不开 GitHub？', 'Can’t open GitHub?') }}</h3>
          <p>
            {{
              t(
                '把这份公开手册和指令一起发给 AI。文件不含你的记录。',
                'Attach this public guide with your prompt. It contains no personal notes.',
              )
            }}
          </p>
          <a :href="withBase(en ? '/field-guide.en.txt' : '/field-guide.zh.txt')" download
            >{{ t('下载手册文本', 'Download guide') }} (.txt) ↓</a
          >
        </div>
      </aside>
    </div>
    <div class="ac-extra">
      <details id="skill" ref="skill">
        <summary>
          {{ t('进阶用法 · 安装部署 Skill', 'Advanced · Install the deployment skill') }}
        </summary>
        <p>
          {{
            t(
              '只用聊天助手可以跳过。Skill 是一份供本地助手反复读取的操作指南。',
              'Skip this for chat. A skill gives your local assistant a reusable guide.',
            )
          }}
        </p>
        <ol>
          <li>
            <a :href="withBase('/deploy-personal-vps.zip')" download
              >{{ t('下载独立 Skill', 'Download the standalone skill') }} ↓</a
            >
            {{ t('解压并检查内容。', 'Extract and review the files.') }}
          </li>
          <li>
            {{
              t(
                '将整个 deploy-personal-vps 文件夹放到工作项目下的',
                'Place the entire deploy-personal-vps folder in your project under',
              )
            }}
            <code>.agents/skills/</code> {{ t('，重新打开项目。', 'and reopen the project.') }}
          </li>
          <li>
            {{
              t(
                '在 Codex 中输入下面这句话，再附上刚才生成的消息。',
                'Start your Codex chat with the following and append your generated message.',
              )
            }}
          </li>
        </ol>
        <code>{{
          t(
            '请使用 $deploy-personal-vps，每次只带我做一步，等待我的反馈。',
            'Use $deploy-personal-vps. Give one step at a time and wait for my reply.',
          )
        }}</code>
      </details>
    </div>
  </section>
</template>
<style src="./assistant.css"></style>
