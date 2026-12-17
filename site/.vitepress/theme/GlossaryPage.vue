<script setup>
import { computed, ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useData } from 'vitepress'
import { categories, glossary, searchWords } from '../../glossary.mjs'
const { lang } = useData()
const en = computed(() => lang.value === 'en')
const t = (zh, eng) => (en.value ? eng : zh)
const input = ref(null),
  query = ref(''),
  group = ref('all'),
  ready = ref(false),
  marker = ref(null)
const groups = [['all', '全部', 'All'], ...categories]
const results = computed(() => searchWords(query.value, group.value))
const groupsShown = computed(() => new Set(results.value.map(word => word.group)))
const shown = computed(() => new Set(results.value.map((word) => word.id)))
const active = computed(() => group.value !== 'all' || query.value.trim() !== '')
const browseLabel = computed(
  () => groups.find((row) => row[0] === group.value)[1 + Number(en.value)],
)
function change(category) {
  group.value = category
  marker.value.querySelector('.lex-match')?.classList.remove('lex-match')
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
  const y = marker.value.getBoundingClientRect().top
  const bar = marker.value.querySelector('.lex-search')
  const top = parseFloat(getComputedStyle(bar).top) || 0
  if (y < top) window.scrollBy({ top: y - top })
}
function reset() {
  query.value = ''
  change('all')
  input.value?.focus({ preventScroll: true })
}
let scrollFrame
async function revealTerm() {
  const id = location.hash.slice(1)
  const term = glossary.some((word) => word.id === id)
  if (!term && !categories.some(([key]) => id === 'terms-' + key)) return
  // A section jump must preserve the active filter. A direct term link must reveal its entry.
  if (term) {
    query.value = ''
    group.value = 'all'
  }
  await nextTick()
  cancelAnimationFrame(scrollFrame)
  // VitePress scrolls to a heading on its next frame. Leave room for the sticky
  // search bar, too, and mark the entry even after a pushState navigation.
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = requestAnimationFrame(() => {
      if (!marker.value || location.hash.slice(1) !== id) return
      const target = document.getElementById(id)
      marker.value.querySelector('.lex-match')?.classList.remove('lex-match')
      if (term) target?.closest('section')?.classList.add('lex-match')
      target?.scrollIntoView({ block: 'start' })
    })
  })
}
onMounted(() => {
  ready.value = true
  window.addEventListener('hashchange', revealTerm)
  revealTerm()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(scrollFrame)
  window.removeEventListener('hashchange', revealTerm)
})
</script>
<template>
  <div ref="marker" class="lexicon">
    <div class="lex-search" role="search">
      <div>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7" />
          <path d="m16 16 5 5" />
        </svg>
        <input
          ref="input"
          v-model="query"
          type="text"
          inputmode="search"
          autocomplete="off"
          :disabled="!ready"
          :aria-label="t('搜索小词典', 'Search the glossary')"
          :placeholder="t('搜索 SSH、流量、丢包…', 'Search SSH, packet loss…')"
          @input="change('all')"
          @keydown.esc="reset"
        />
        <button v-if="query" @click="reset" :aria-label="t('清空搜索', 'Clear search')">×</button>
      </div>
    </div>
    <div class="lex-grid">
      <nav :aria-label="t('词条分类', 'Categories')">
        <button
          v-for="[id, zh, eng] in groups"
          :key="id"
          :disabled="!ready"
          :aria-pressed="id === group"
          @click="change(id)"
        >
          {{ t(zh, eng)
          }}<span>{{
            id === 'all' ? glossary.length : glossary.filter((w) => w.group === id).length
          }}</span>
        </button>
      </nav>
      <div class="lex-list">
        <div class="lex-result" role="status">
          <span
            >{{ query.trim() ? t('搜索结果', 'Results') : browseLabel }} ·
            {{
              t(
                '共 ' + shown.size + ' 个词条',
                shown.size === 1 ? '1 term' : shown.size + ' terms',
              )
            }}</span
          >
          <button v-if="active" @click="reset">{{ t('查看全部', 'Show all') }}</button>
        </div>
        <p v-if="!shown.size" class="lex-empty">
          {{
            t(
              '没有找到匹配的词。试试更短的关键词，或改用英文缩写。',
              'No matches. Try a shorter word or an abbreviation.',
            )
          }}
        </p>
        <slot :shown="shown" :groups-shown="groupsShown" />
      </div>
    </div>
  </div>
</template>
