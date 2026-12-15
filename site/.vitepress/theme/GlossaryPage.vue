<script setup>
import { computed, ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useData, withBase } from 'vitepress'
import { categories, glossary, searchWords } from '../../glossary.mjs'
import { night } from './ReadingMode.vue'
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
  if (y < 64) window.scrollBy({ top: y - 64 })
}
function reset() {
  query.value = ''
  change('all')
  input.value?.focus({ preventScroll: true })
}
let scrollFrame
async function revealTerm() {
  const id = location.hash.slice(1)
  if (!glossary.some((word) => word.id === id)) return
  query.value = ''
  group.value = 'all'
  await nextTick()
  cancelAnimationFrame(scrollFrame)
  // VitePress scrolls to a heading on its next frame. Leave room for the sticky
  // search bar, too, and mark the entry even after a pushState navigation.
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = requestAnimationFrame(() => {
      if (!marker.value || location.hash.slice(1) !== id) return
      const target = document.getElementById(id)
      marker.value.querySelector('.lex-match')?.classList.remove('lex-match')
      target?.closest('section')?.classList.add('lex-match')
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
  <div class="lesson lexicon" :class="{ night }">
    <header class="read-head read-width">
      <div class="crumbs">
        <a :href="withBase(en ? '/en/' : '/')">{{ t('首页', 'Home') }}</a
        ><span>/</span
        ><a :href="withBase((en ? '/en/' : '/') + 'beginner-walkthrough.html')">{{
          t('在线阅读', 'Guide')
        }}</a>
      </div>
      <slot name="title" />
      <p>
        {{
          t('搜中文或英文都行，试试「连不上」。', 'Search in English or Chinese. Try “timed out”.')
        }}
      </p>
      <svg class="lex-book" viewBox="0 0 340 151" aria-hidden="true">
        <defs>
          <pattern id="lex-dots" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.25" fill="currentColor" />
          </pattern>
        </defs>
        <path d="M1 18H338V144H1z" opacity=".24" fill="url(#lex-dots)" />
        <g stroke-linejoin="round" stroke-linecap="round">
          <path
            d="M5 86h43l32 28h45m78-54h45l29-29h47"
            stroke="currentColor"
            fill="none"
            stroke-width="1.6"
          />
          <g stroke="currentColor" stroke-width="2" fill="var(--paper)">
            <circle cx="6" cy="86" r="4" />
            <circle cx="324" cy="31" r="4" />
          </g>
          <path fill="#407d71" opacity=".17" d="M85 100l104 48 102-52-97-44z" />
          <g stroke="#123b34" stroke-width="2">
            <path d="M79 72l102-51 92 52v15l-99 50-90-43q-7-4-5-23" fill="#126454" />
            <path d="M91 70l85 40 90-43v18l-92 45-83-40z" fill="#faf7e8" />
            <path d="M183 117l81-40m-77 46l78-41" stroke="#87ac99" stroke-width="1.1" />
            <path d="M173 114l-89-43q-8 0-5 15 1 7 9 11l86 41q-5-12-1-24Z" fill="#185248" />
            <path d="M83 71l106-52 84 43-100 52z" fill="#9cd6bb" />
            <path d="M99 79l105-52" fill="none" />
            <path
              d="M169 91l-30-15q9-10 30-16 7-13 27-15l32 15q-16 4-26 15-18 3-33 16Z"
              fill="#f8fff3"
            />
            <path d="M169 60l33 15m-47-1 19 9m12-28 20 10" fill="none" stroke-width="1.4" />
            <path d="M209 104l17-8 21 10-12 1-2 9z" fill="#ffac69" stroke-width="1.5" />
          </g>
          <path d="M57 30v17m-8-8h16m229 54v21m-10-11h20" stroke="#e58946" stroke-width="2.5" />
        </g>
      </svg>
    </header>
    <div class="read-width" ref="marker">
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
          <slot :shown="shown" />
          <a class="lex-return" :href="withBase((en ? '/en/' : '/') + 'beginner-walkthrough.html')"
            >{{ t('阅读新手教程', 'Read the beginner guide') }} →</a
          >
        </div>
      </div>
    </div>
  </div>
</template>
