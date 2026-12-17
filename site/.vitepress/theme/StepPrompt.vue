<script setup>
import { computed, ref, nextTick, watch } from 'vue'
import { useData } from 'vitepress'
import { chapterPrompt } from '../../chapter-prompt.mjs'
const props = defineProps({ pageId: String, section: String, anchor: String, caption: String })
const {lang} = useData()
const en = computed(() => lang.value === 'en')
const t=(a,b)=>en.value?b:a
const text=computed(()=>chapterPrompt(props.pageId, props.section, props.anchor, en.value))
const status=ref(''), area=ref(null), preview=ref(false), pending=ref(false)
watch(text,()=>{status.value='';preview.value=false})
async function copy() {
  const snapshot=text.value
  pending.value=true
  try {
    await navigator.clipboard.writeText(snapshot)
    if (text.value===snapshot) status.value=t('已复制，粘贴到 AI 对话即可。','Copied. Paste into your AI chat.')
  } catch {
    if (text.value!==snapshot) return
    preview.value=true
    status.value=t('请手动复制下方文字。','Copy the selected text below.')
    await nextTick()
    area.value?.focus()
    area.value?.select()
  } finally {
    pending.value=false
  }
}
</script>
<template>
  <div class="step-prompt">
    <button type="button" class="step-copy" :disabled="pending" @click="copy">
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <rect x="7" y="7" width="10" height="11" rx="2"/><path d="M4 13H3V2h10v2"/>
      </svg>
      {{ caption || t('复制这一步给 AI','Copy step for AI') }}
    </button>
    <button type="button" class="step-preview" :aria-expanded="preview" @click="preview=!preview">
      {{preview?t('收起','Hide'):t('预览指令','Preview')}}
    </button>
    <small role="status">{{status}}</small>
    <textarea v-if="preview" ref="area" rows="7" :aria-label="t('当前步骤指令','Step prompt')" :value="text" readonly/>
  </div>
</template>
