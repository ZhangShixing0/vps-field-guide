<script setup>
import { useData, withBase } from 'vitepress'
import { computed, ref } from 'vue'
import { night } from './ReadingMode.vue'
import Guide from './Guide.vue'
const { lang } = useData()
const en = computed(() => lang.value === 'en')
const stage = ref('new')
const heading = computed(() => {
  const titles = {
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
</script>

<template>
  <div class="lesson ai-reader" :class="{ night }">
    <header class="read-head read-width">
      <div class="crumbs">
        <a :href="withBase(en ? '/en/' : '/')">{{ en ? 'Home' : '首页' }}</a
        ><span>/</span>{{ en ? 'AI setup' : 'AI 部署' }}
      </div>
      <h1>{{ heading }}</h1>
      <p>
        {{
          en
            ? 'Paste the prompt into a new chat. Ask AI to use our field notes and guide you step by step.'
            : '把下方指令发给 AI，让它参考我们的实测经验，从你现在这一步开始。'
        }}
      </p>
      <svg class="ai-drawing" viewBox="0 0 342 154" aria-hidden="true">
        <defs>
          <pattern id="ai-dots" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="currentColor" />
          </pattern>
        </defs>
        <path d="M1 16H338V144H1z" opacity=".22" fill="url(#ai-dots)" />
        <g stroke-linecap="round" stroke-linejoin="round">
          <path
            d="M5 96h44l33-33h44m79 15h44l28 28h50"
            stroke="currentColor"
            fill="none"
            stroke-width="1.6"
          />
          <g stroke="currentColor" stroke-width="2" fill="var(--paper)">
            <circle cx="6" cy="96" r="4" />
            <circle cx="327" cy="106" r="4" />
          </g>
          <path fill="#407d71" opacity=".15" d="M74 111l82 39 117-49-80-45z" />
          <g stroke="#163f35" stroke-width="2">
            <path d="M84 74l76 35 81-37v30l-81 37-76-35z" fill="#3e8972" />
            <path d="M84 74l76-34 81 32-81 37z" fill="#98d9bb" />
            <path d="M84 74l76 35v30l-76-35z" fill="#f7fbef" />
            <path d="M98 90l24 11m-24-4 24 11m54 4 49-22m-49 29 49-22" fill="none" />
            <circle cx="144" cy="117" r="3" fill="#ffa96e" />
            <path
              d="M112 23q0-8 8-8h85q8 0 8 8v44q0 8-8 8h-42l-17 15V75h-26q-8 0-8-8z"
              fill="#0b5c48"
            />
            <path d="M129 34l12 11-12 11m22-1h24" stroke="#edfff6" stroke-width="4" fill="none" />
            <path d="M228 12q3 22 23 24-20 3-23 24-4-21-24-24 20-2 24-24Z" fill="#ffad71" />
          </g>
          <path d="M72 24v16m-8-8h16m198 11v21m-10-11h20" stroke="#de8548" stroke-width="2.5" />
        </g>
      </svg>
    </header>
    <div class="read-width"><Guide mode="assistant" @topic="stage = $event" /></div>
  </div>
</template>
