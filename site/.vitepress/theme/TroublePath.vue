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
    el.scrollIntoView({ block: 'center' })
  }
}
</script>
<template>
  <section class="trouble" v-if="path">
    <a class="all-paths" :href="url('diagnose')">← {{ t('换一个现象', 'Other symptoms') }}</a>
    <h2 id="observed">{{ t('你看到了什么？', 'What did you observe?') }}</h2>
    <div class="observations" role="group" aria-labelledby="observed">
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
        {{ t('还没对照', 'Not checked yet') }}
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
          '只带入所选现象和结果。不会发送消息。',
          'Only this symptom and result carry over. Nothing is sent.',
        )
      }}</small>
    </div>
    <CaseDraft :key="key" v-if="key && key !== 'unknown'" :issue="id" :result="key" />
  </section>
</template>
