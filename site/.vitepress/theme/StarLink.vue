<script setup>
import { useData } from 'vitepress'
import { repo } from '../../catalog.mjs'

defineProps({ context: { type: String, required: true } })
const { lang } = useData()
const hints = {
  prompt: ['下次还想用这段指令？', 'Want to find these prompts again?'],
  report: ['留着下次复测用。', 'Keep the guide handy for your next test.'],
  monitor: ['方便下次找设置教程。', 'Save the setup guide for later.'],
}
</script>

<template>
  <aside class="guide-save" :data-saved-after="context">
    {{ hints[context][lang === 'en' ? 1 : 0] }}
    <a :href="repo" rel="noopener noreferrer" target="_blank">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8"/>
      </svg>
      {{ lang === 'en' ? 'Star on GitHub' : '去 GitHub 点 Star 收藏' }} ↗
    </a>
  </aside>
</template>

<style scoped>
.guide-save { display:flex; align-items:center; flex-wrap:wrap; gap:0 10px; margin-top:8px; font-size:14px; line-height:1.6; font-weight:400; color:inherit }
.guide-save a { display:inline-flex; align-items:center; gap:6px; min-height:44px; font-size:inherit; font-weight:600; text-underline-offset:4px; text-decoration:underline; color:inherit }
.guide-save a:hover, .guide-save a:focus-visible { text-decoration-thickness:2px }
</style>
