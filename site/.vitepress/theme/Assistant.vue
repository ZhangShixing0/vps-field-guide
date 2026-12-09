<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { withBase } from 'vitepress'
import { message, devices } from '../../assistant.mjs'
import { journey } from '../../journey.mjs'
const props = defineProps(['p', 'en', 'url', 'name', 'hasRecord', 'loaded'])
const t = (a, b) => (props.en ? b : a)
const stage = ref(0),
  topic = ref(''),
  mode = ref(props.p.mode === 'local' ? 'local' : 'chat'),
  device = ref('ask'),
  task = ref(props.p.cursor),
  manual = ref(false),
  copied = ref(false),
  pending = ref(false),
  area = ref(null),
  heading = ref(null),
  skill = ref(null),
  previous = ref(0)
const steps = computed(() => journey(props.p, props.en).steps)
const resume = computed(() => topic.value === 'resume')
const prompt = computed(() =>
  message(
    { topic: topic.value, mode: mode.value, device: device.value, project: props.p, task: task.value },
    props.en,
  ),
)
const choices = computed(() => [
  [
    'buy',
    'M3 8h18l-2 12H5z M8 9V6a4 4 0 0 1 8 0v3',
    t('我还没买 VPS', 'I need a VPS'),
    t('帮我选套餐，测一测晚高峰', 'Compare plans and test busy hours'),
  ],
  [
    'new',
    'M3 3h18v7H3z M3 14h18v7H3z M7 6h2m-2 11h2',
    t('我刚买好 VPS', 'I have a new VPS'),
    t('从第一次登录开始，带我搭起来', 'Walk me from first login to a working setup'),
  ],
  [
    'fix',
    'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0m-2 5 7 7',
    t('已经搭好了，但不好用', 'Something is wrong'),
    t('帮我查超时、掉线或出口不对', 'Check timeouts, drops or an unexpected exit'),
  ],
])
const assistants = computed(() => [
  [
    'chat',
    'M3 4h18v13H9l-6 4z M7 9h10m-10 4h6',
    t('我用 ChatGPT、Claude 等', 'ChatGPT, Claude or similar'),
    t('AI 一步步教我，我自己操作', 'I follow the instructions myself'),
  ],
  [
    'local',
    'm8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
    t('我用 Codex 等本地工具', 'Codex or another local tool'),
    t('先看操作计划，再授权 AI 协助执行', 'Review the plan before allowing changes'),
  ],
])
const labels = computed(() =>
  t(['你的进度', '使用的 AI', '复制并开始'], ['Start', 'Your AI', 'Copy']),
)
const titles = computed(() =>
  t(
    ['你现在到哪一步了？', '你平时用哪种 AI？', '把这段话发给 AI', '现在，打开你的 AI'],
    [
      'Where are you starting?',
      'Which AI do you use?',
      'Your message is ready',
      'Open your AI assistant',
    ],
  ),
)
const example = computed(
  () =>
    ({
      buy: t(
        ['你每年能接受多少续费？', '大约 300 元，我主要用家里的宽带。'],
        ['What annual renewal fits your budget?', 'Around $50. I mostly use home broadband.'],
      ),
      new: t(
        ['你在商家面板里看到控制台了吗？', '看到了，有一个叫 VNC 的按钮。'],
        ['Can you find the provider console?', 'Yes. I see a button labeled VNC.'],
      ),
      fix: t(
        ['哪些设备出现了什么问题？', '电脑和手机都超时，另一个节点可以用。'],
        ['Which devices are affected?', 'Both time out. A second connection works.'],
      ),
      resume: t(
        ['上一步实际看到了什么？', '我还没有操作，请先告诉我在哪个窗口完成。'],
        ['What did you observe last time?', 'I have not started. Which window do I use?'],
      ),
    })[topic.value] ||
    t(
      ['你已经买好 VPS 了吗？', '刚买好，还不知道怎么登录。'],
      ['Do you already have a VPS?', 'Yes. I need help logging in.'],
    ),
)
const art = computed(() => (stage.value >= 2 ? 'flag' : stage.value === 1 ? 'inspect' : 'walk'))
async function go(n) {
  stage.value = n
  manual.value = false
  await nextTick()
  heading.value?.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
function chooseDevice(d) {
  device.value = d
  manual.value = false
}
function finishManual() {
  copied.value = false
  go(3)
}
function start(k) {
  topic.value = k
  previous.value = k === 'quick' ? 0 : 1
  go(k === 'quick' ? 2 : 1)
}
function resumeNow() {
  topic.value = 'resume'
  previous.value = 0
  task.value = props.p.cursor
  go(2)
}
function pick(k) {
  if (!stage.value) start(k)
  else {
    mode.value = k
    go(2)
  }
}
async function copy(quick = false) {
  if (pending.value) return
  if (quick) {
    if (stage.value !== 0) return
    topic.value = 'quick'
    previous.value = 0
  }
  const value = prompt.value
  pending.value = true
  try {
    await navigator.clipboard.writeText(value)
    if (value === prompt.value) {
      copied.value = true
      await go(3)
    }
  } catch {
    if (value !== prompt.value) return
    await go(2)
    manual.value = true
    await nextTick()
    area.value?.focus()
    area.value?.select()
  } finally {
    pending.value = false
  }
}
async function openSkill() {
  skill.value.open = !skill.value.open
  if (!skill.value.open) return
  await nextTick()
  skill.value.querySelector('summary').focus()
  skill.value.scrollIntoView({ block: 'center' })
}
onMounted(() => {
  if (!props.loaded) return
  if (location.hash === '#resume') resumeNow()
  if (location.hash === '#skill' && !skill.value.open) openSkill()
})
</script>
<template>
  <section class="coach">
    <ol
      v-if="stage < 2 || (!resume && topic !== 'quick')"
      class="ac-steps"
      :aria-label="t('生成消息的步骤', 'Message steps')"
    >
      <li
        v-for="(l, i) in labels"
        :key="i"
        :aria-current="Math.min(stage, 2) === i ? 'step' : undefined"
      >
        {{ stage > i ? '✓' : '0' + (i + 1) }}　{{ l }}
      </li>
    </ol>
    <div v-if="hasRecord && stage === 0" class="ac-return">
      <button class="ac-link ac-resume" @click="resumeNow">
        {{ t('继续上次的任务', 'Resume my task') }} →</button
      ><small>{{ name }} · {{ steps[props.p.cursor].title }}</small>
    </div>
    <div class="ac-stage">
      <aside aria-hidden="true">
        <div class="ac-art" :class="'ac-' + art">
          <img :src="withBase(art === 'walk' ? '/relay.webp' : '/poses.webp')" alt="" />
        </div>
        <p>
          {{
            stage === 0
              ? t(
                  '不用懂协议，从你熟悉的地方开始。',
                  'Start with what you know. No networking jargon needed.',
                )
              : stage === 1
                ? t('用平时聊天的 AI 就可以。', 'Your usual chat assistant works.')
                : t('每次做一步，确认结果再继续。', 'Take one step, check the result, then continue.')
          }}
        </p>
      </aside>
      <div class="ac-content">
        <div class="ac-label">
          {{
            stage === 3
              ? copied
                ? t('已复制', 'Copied')
                : t('手动复制', 'Manual copy')
              : t('AI 部署', 'AI setup')
          }}
        </div>
        <h1 ref="heading" tabindex="-1">{{ titles[stage] }}</h1>
        <template v-if="stage < 2">
          <p class="ac-intro">
            {{
              stage
                ? t('选你常用的方式，下一步就能复制。', 'Choose how to work. Copy your message next.')
                : t(
                    '选一项，生成可以直接发给 AI 的消息。',
                    'Choose your situation to get a message for your AI.',
                  )
            }}
          </p>
          <div class="ac-list">
            <button
              v-for="[key, path, title, desc] in stage ? assistants : choices"
              :key="key"
              class="ac-choice"
              :data-choice="key"
              @click="pick(key)"
            >
              <span class="ac-icon"
                ><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="path" /></svg></span
              ><span
                ><strong>{{ title }}</strong
                ><small>{{ desc }}</small></span
              ><span aria-hidden="true">→</span>
            </button>
          </div>
          <button v-if="stage" class="ac-link" @click="go(0)">← {{ t('上一步', 'Back') }}</button>
          <div v-else class="ac-fast">
            <button class="ac-link ac-starter" :disabled="pending" @click="copy(true)">
              {{ t('直接复制，让 AI 从头问我', 'Copy a starter and let AI ask me') }} →</button
            ><button @click="start('quick')">{{ t('先预览', 'Preview') }}</button>
          </div>
        </template>
        <template v-else-if="stage === 2">
          <template v-if="resume">
            <p class="ac-intro">{{ name }}</p>
            <label
              >{{ t('继续哪一步？', 'Resume which step?')
              }}<select aria-label="Step" v-model="task" @change="manual = false">
                <option v-for="(s, i) in steps" :key="i" :value="i">{{ i + 1 }} · {{ s.title }}</option>
              </select></label
            >
            <label
              >{{ t('使用方式', 'How to work')
              }}<select v-model="mode" @change="manual = false">
                <option v-for="x in assistants" :key="x[0]" :value="x[0]">{{ x[2] }}</option>
              </select></label
            >
            <a :href="url(steps[task].page)">{{ t('查看这一步的说明', 'Read this step') }} →</a>
            <p class="ac-caution">
              {{
                t(
                  '这段消息包含当前档案的摘要和检查结果。请先核对地区、链接和端口。',
                  'This includes your record summary and checks. Review locations, links and ports before sharing.',
                )
              }}
            </p></template
          >
          <template v-else-if="topic !== 'quick'">
            <p class="ac-intro">
              {{ choices.find((x) => x[0] === topic)?.[2] }} ·
              {{ mode === 'local' ? t('本地工具', 'Local tool') : t('聊天助手', 'Chat') }}
            </p>
            <div class="ac-devices" role="group" :aria-label="t('使用设备', 'Devices')">
              <button
                v-for="(d, i) in devices"
                :key="d"
                :aria-pressed="device === d"
                @click="chooseDevice(d)"
              >
                {{
                  t(['让 AI 问我', '电脑', '手机', '两者都用'], ['Ask me', 'Computer', 'Phone', 'Both'])[
                    i
                  ]
                }}
              </button>
            </div>
          </template>
          <p v-else class="ac-intro">
            {{
              t(
                'AI 会先问你的情况。无需安装 Skill。',
                'AI will ask about your situation. No skill installation needed.',
              )
            }}
          </p>
          <div class="ac-paper">
            <div class="ac-paper-top">
              <b>{{ t('消息预览', 'Message preview') }}</b
              ><button class="ac-copy" :disabled="pending" @click="copy(false)">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8h12v13H8z M4 16V3h12" /></svg
                >{{ t('复制给 AI', 'Copy for AI') }}
              </button>
            </div>
            <textarea
              v-if="manual"
              ref="area"
              readonly
              :aria-label="t('手动复制', 'Copy manually')"
              :value="prompt"
              @focus="$event.target.select()"
            ></textarea>
            <pre v-else tabindex="0">{{ prompt }}</pre>
          </div>
          <div v-if="manual" role="alert">
            {{
              t(
                '浏览器无法自动复制。请全选上方文字，按 Ctrl+C 或长按复制。',
                'Clipboard unavailable. Select the text above and copy it manually.',
              )
            }}
            <button class="ac-link" @click="finishManual">
              {{ t('我已手动复制，下一步', 'I copied it. Continue') }} →
            </button>
          </div>
          <p class="ac-safe">
            {{
              t(
                '复制后粘贴到自己的 AI 对话。本站不会代发。请勿提供密码、私钥或二维码。',
                'Paste into your own chat. Nothing is sent here. Keep passwords, keys and QR codes private.',
              )
            }}
          </p>
          <button class="ac-link" @click="go(previous)">← {{ t('返回修改', 'Back') }}</button>
        </template>
        <template v-else>
          <p class="ac-intro">
            {{
              topic !== 'quick' && mode === 'local'
                ? t(
                    '在本地助手中打开工作项目，粘贴消息，核对后发送。先看计划，再授权改动。',
                    'Open your project in your local assistant. Paste, review and send. Review changes before authorizing them.',
                  )
                : t(
                    '打开 ChatGPT、Claude 或你常用的 AI，新建对话，粘贴刚才的消息，检查后发送。',
                    'Start a chat in your usual assistant, paste the message, review and send.',
                  )
            }}
          </p>
          <div class="ac-example">
            <b>{{ t('对话示例', 'Example conversation') }}</b>
            <p><strong>AI</strong> {{ example[0] }}</p>
            <p>
              <strong>{{ t('我', 'Me') }}</strong> {{ example[1] }}
            </p>
          </div>
          <p>
            {{
              t(
                '按实际情况回答。看不懂就让 AI 解释，不要发密码、私钥或完整配置。',
                'Reply with what you see. Ask for clarification and keep credentials and full profiles private.',
              )
            }}
          </p>
          <button class="ac-link" @click="go(2)">
            ← {{ t('查看或重新复制', 'Review or copy again') }}</button
          ><button class="ac-link" @click="go(0)">{{ t('重新选择', 'Start over') }}</button>
        </template>
      </div>
    </div>
    <footer class="ac-foot">
      <a :href="url('plan')">{{
        hasRecord ? t('查看我的步骤', 'My steps') : t('自己跟着手册搭建', 'Follow the setup guide')
      }}</a
      ><button class="ac-link" aria-controls="skill" @click="openSkill">
        {{ t('安装 Codex Skill', 'Install Codex skill') }} ↓
      </button>
    </footer>
    <details id="skill" ref="skill">
      <summary>
        {{ t('进阶 · 在 Codex 中使用部署 Skill', 'Advanced · Use the deployment skill in Codex') }}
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
  </section>
</template>
<style src="./assistant.css"></style>
