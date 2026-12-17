<script setup>
import { ref, computed, nextTick, watch } from 'vue'
import { useData } from 'vitepress'
import { readerHelp } from '../../reader-help.mjs'

const props = defineProps({ pageId: { type: String, required: true } })
const { lang } = useData()
const en = computed(() => lang.value === 'en')
const t = (zh, eng) => en.value ? eng : zh
const options = computed(() => readerHelp(props.pageId, en.value))
const mode = ref('')
const selection = ref(-1)
const selected = computed(() => options.value[selection.value])
const preview = ref(false)
const note = ref('')
const area = ref(null)
const region = ref(null)
const pending = ref(false)
watch([() => props.pageId, en], () => {
  mode.value = ''
  selection.value = -1
})
watch([mode, selection], () => {
  note.value = ''
  preview.value = false
})

function reveal() {
  nextTick(() => {
    const panel = region.value
    if (!panel || !mode.value) return
    const bounds = panel.getBoundingClientRect()
    if (bounds.bottom > window.innerHeight - 20) {
      panel.scrollIntoView({ block: bounds.height > innerHeight - 155 ? 'start' : 'nearest' })
    }
  })
}
function toggle(which) {
  mode.value = mode.value === which ? '' : which
  reveal()
}
async function copy() {
  if (!selected.value || pending.value) return
  const item = selected.value
  pending.value = true
  try {
    await navigator.clipboard.writeText(item.prompt)
    if (selected.value === item && mode.value === 'help')
      note.value = t('已复制，粘贴到你常用的 AI 对话里即可。', 'Copied. Paste the question into your AI chat.')
  } catch {
    if (selected.value !== item || mode.value !== 'help') return
    preview.value = true
    note.value = t('请手动复制选中的提问。', 'Copy the selected question manually.')
    await nextTick()
    area.value?.focus()
    area.value?.select()
  } finally {
    pending.value = false
    reveal()
  }
}
</script>

<template>
  <div role="region" class="reader-help" ref="region" :aria-label="t('本页帮助与反馈', 'Chapter help and feedback')">
    <div class="help-bar">
      <button type="button" aria-controls="reader-support" :aria-expanded="mode === 'help'" @click="toggle('help')">
        <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1-1.5 2M12 17v.1"/>
        </svg>{{ t('这一步卡住了？', 'Stuck on this step?') }}
      </button>
      <button type="button" aria-controls="reader-support" :aria-expanded="mode === 'feedback'" @click="toggle('feedback')">
        {{ t('反馈本页', 'Give feedback') }}
      </button>
    </div>
    <div id="reader-support" v-show="mode" class="help-inner">
      <template v-if="mode">
        <p class="question">{{ mode === 'help'
          ? t('你想先解决什么？', 'Where do you need help?')
          : t('希望我们把哪一点讲清楚？', 'What could we explain better?') }}</p>
        <div class="choices" role="group" :aria-label="t('选择问题', 'Choose a question')">
          <button v-for="(option, i) in options" :key="i" type="button"
            :aria-pressed="selection === i" @click="selection = i; reveal()">{{ option.question }}</button>
        </div>
        <div v-if="selected && mode === 'help'" class="answer">
          <p aria-live="polite">{{ selected.hint }}</p>
          <div class="help-actions">
            <button class="help-copy" type="button" :disabled="pending" @click="copy">
              {{ t('复制问题去问 AI', 'Copy question for AI') }}
            </button>
            <button type="button" :aria-expanded="preview" @click="preview = !preview; reveal()">
              {{ preview ? t('收起提问', 'Hide preview') : t('预览提问', 'Preview question') }}
            </button>
          </div>
          <small role="status">{{ note }}</small>
          <textarea v-if="preview" ref="area" readonly rows="8" :aria-label="t('给 AI 的提问', 'Question for AI')" :value="selected.prompt"></textarea>
        </div>
        <div v-if="mode === 'feedback'" class="answer">
          <p>{{ t('只带上本页链接和所选问题。请在 GitHub 补充一句具体情况，检查后再提交。', 'Only the guide page and your selection go into the draft. Add a sentence on GitHub and review before submitting.') }}</p>
          <small>{{ t('提交后用户名和内容会公开。请勿附上 IP、密码、配置、日志或截图。', 'Your username and post will be public. Leave out IPs, passwords, configurations, logs and screenshots.') }}</small>
          <a v-if="selected" class="issue-link" :href="selected.issue" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">
            {{ t('在 GitHub 打开反馈草稿', 'Open draft on GitHub') }} ↗
          </a>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.reader-help {
  margin-top: 32px;
  border-block: 1px solid var(--line);
  color: var(--ink);
  scroll-margin-block: 140px 20px;
  font-size: 16px;
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.help-bar, .choices, .help-actions { display:flex; flex-wrap:wrap; align-items:center; gap:8px }
.help-bar { justify-content:space-between; padding:6px 0 }
.reader-help button, .issue-link {
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  padding:7px 0;
  min-height:44px;
  max-width:100%;
  text-align:left;
  font-size:15px;
  line-height:1.45;
  cursor:pointer;
  color:var(--pine);
}
.help-bar svg { fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round }
.help-bar button:first-child, .question { font-weight:620 }
.help-bar button:last-child { color:var(--sub) }
.help-bar button[aria-expanded=true], .reader-help button:hover, .issue-link { text-decoration:underline; text-underline-offset:4px }
.help-inner { padding:8px 0 20px }
.reader-help p { margin:0 0 12px; font-size:16px; line-height:1.7 }
.choices button { color:var(--ink); padding:9px 13px; border:1px solid var(--line); border-radius:8px }
.choices button[aria-pressed=true] { background:var(--mist); color:var(--pine); font-weight:600; border-color:currentColor }
.answer { margin-top:16px; padding:16px 18px; border-radius:10px; background:var(--wash) }
.help-actions { gap:8px 16px }
.help-actions .help-copy { background:var(--pine); color:var(--paper); border-radius:8px; font-weight:600; padding:10px 15px }
.reader-help small { display:block; font-size:14px; line-height:1.6; color:var(--sub); margin-top:8px }
.reader-help small:empty { display:none }
.issue-link { margin-top:6px; font-weight:600 }
.reader-help textarea { width:100%; padding:12px; margin-top:12px; color:var(--ink); background:var(--paper); font:inherit; border:1px solid var(--line); border-radius:6px; resize:vertical }
.reader-help :is(button, a, textarea):focus-visible { outline:3px solid var(--pine); outline-offset:3px }
@media(max-width:520px) {
  .answer { padding:14px }
  .choices button { padding-inline:11px }
}
@media print { .reader-help { display:none } }
</style>
