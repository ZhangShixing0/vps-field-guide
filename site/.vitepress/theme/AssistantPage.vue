<script setup>
import { useData } from 'vitepress'
import { computed, ref, inject, watchEffect } from 'vue'
import Guide from './Guide.vue'
const title = inject('assistantHeading')
const { lang } = useData()
const en = computed(() => lang.value === 'en')
const stage = ref('quick')
const heading = computed(() => {
  const titles = {
    monitor: ['让 AI 帮你看懂线路表现','Monitor your VPS with AI'],
    verify: ['让 AI 陪你验收','Check your setup with AI'],
    buy: ['让 AI 帮你选 VPS', 'Choose a VPS with AI'],
    fix: ['让 AI 帮你排查故障', 'Troubleshoot with AI'],
    week: ['让 AI 帮你观察晚高峰', 'Check your first week with AI'],
    resume: ['让 AI 接着上次的步骤做', 'Continue with AI'],
    quick: ['让 AI 帮你找到第一步', 'Find your first step with AI'],
    new: ['让 AI 读手册，带你搭 VPN', 'Set up your VPN with AI'],
    audit: ['先检查新机，保留原配置', 'Inspect your VPS without changes'],
    small: ['先看内存和磁盘够不够', 'Check memory and disk first'],
    docker: ['保护已有的 Docker 服务', 'Preserve existing Docker services'],
  }
  return titles[stage.value][+en.value]
})
watchEffect(() => { title.value = heading.value })
</script>
<template>
  <Guide mode="assistant" @topic="stage = $event" />
</template>
