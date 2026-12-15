<script>
import { ref } from 'vue'
export const night = ref(false)
</script>
<script setup>
import { computed, onMounted } from 'vue'
import { useData } from 'vitepress'
const { lang, page } = useData()
const ready = ref(false)
const reader = computed(
  () => !['index.md', '404.md'].includes(page.value.relativePath.split('/').pop()),
)
const label = computed(() =>
  lang.value === 'en'
    ? night.value
      ? 'Switch to light mode'
      : 'Switch to night mode'
    : night.value
      ? '切换到日间阅读'
      : '切换到夜间阅读',
)
onMounted(() => {
  ready.value = true
  try {
    night.value = localStorage.getItem('vfg.reader.night') === '1'
  } catch {}
})
function toggle() {
  night.value = !night.value
  try {
    localStorage.setItem('vfg.reader.night', night.value ? '1' : '0')
  } catch {}
}
</script>
<template>
  <button
    v-if="reader"
    class="reader-mode"
    :title="label"
    :aria-label="label"
    :disabled="!ready"
    @click="toggle"
  >
    <svg v-if="!night" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M17 12A7.5 7.5 0 0 1 8 3a7.5 7.5 0 1 0 9 9Z" />
    </svg>
    <svg v-else viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="4" />
      <path d="M10 1v2m0 14v2M1 10h2m14 0h2M4 4l1 1m10 10 1 1M4 16l1-1M15 5l1-1" />
    </svg>
  </button>
</template>
