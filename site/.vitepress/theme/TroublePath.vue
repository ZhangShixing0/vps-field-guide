<script setup>
import { computed, ref, onMounted, nextTick } from 'vue'
import { useData, withBase } from 'vitepress'
import { routes, resolveIssue } from '../../../knowledge/routes.mjs'
import { link } from '../../coach.mjs'
import { fixUrl } from '../../support.mjs'
import CaseDraft from './CaseDraft.vue'
const props = defineProps({ id: String })
const { lang } = useData(),
  en = computed(() => lang.value === 'en')
const ready = ref(false),
  key = ref('')
onMounted(() => (ready.value = true))
const t = (zh, eng) => (en.value ? eng : zh)
const url = (id) => withBase('/' + link(id, en.value))
const path = computed(() => routes.find((x) => x.id === props.id))
const result = computed(() => resolveIssue(props.id, key.value, en.value))
const advice = ref(null)
async function pick(value) {
  key.value = value
  await nextTick()
  const el = advice.value
  if (el && el.getBoundingClientRect().bottom > window.innerHeight - 16) {
    el.scrollIntoView({ block: 'nearest' })
  }
}
</script>
<template>
  <section class="trouble" v-if="path">
    <h2 id="observed">
      {{
        id === 'one-timeout'
          ? t('网页能打开吗？', 'Does the page load?')
          : t('选择你实际看到的结果', 'Choose your result')
      }}
    </h2>
    <div
      class="observations"
      :class="{ 'timeout-options': id === 'one-timeout' }"
      role="group"
      aria-labelledby="observed"
    >
      <button
        v-for="choice of path.choices"
        :key="choice.key"
        :data-result="choice.key"
        :aria-pressed="key === choice.key"
        :disabled="!ready"
        @click="pick(choice.key)"
      >
        {{ choice.label[+en] }}
      </button>
      <button
        data-result="unknown"
        :aria-pressed="key === 'unknown'"
        :disabled="!ready"
        @click="pick('unknown')"
      >
        {{ t('还没试过，先看操作步骤', 'Not checked yet. Show me how') }}
      </button>
    </div>
    <div class="follow-up" ref="advice" aria-live="polite" v-if="key">
      <strong>{{
        key === 'unknown' ? t('从这一步开始', 'Start here') : t('下一步', 'Next check')
      }}</strong>
      <p>{{ result.next }}</p>
      <a class="ask-next" :href="fixUrl(url, id, key)"
        >{{ t('预览 AI 排障指令', 'Preview my AI prompt') }} →</a
      >
      <small>{{
        t(
          '下一页会根据你的选择写好提问，供你复制给 AI。网站不会自动发送。',
          'The next page prepares a question you can copy into your AI chat. Nothing is sent automatically.',
        )
      }}</small>
    </div>
    <CaseDraft :key="key" v-if="key && key !== 'unknown'" :issue="id" :result="key" />
    <a class="all-paths" :href="url('diagnose')"
      >← {{ t('返回排障向导', 'Back to troubleshooting') }}</a
    >
  </section>
</template>
