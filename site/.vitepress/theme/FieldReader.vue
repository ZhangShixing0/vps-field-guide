<script setup>
import { night } from './ReadingMode.vue'
import WordPopup from './WordPopup.vue'
import TermText from './TermText.vue'
import { computed, onMounted, onBeforeUnmount, ref, nextTick, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import { chapters, lesson } from '../../reading.mjs'
import { pages } from '../../catalog.mjs'
import { routes } from '../../../knowledge/routes.mjs'
import { link } from '../../coach.mjs'
const props = defineProps({ pageId: String })
const { lang } = useData()
const en = computed(() => lang.value === 'en')
const t = (zh, english) => (en.value ? english : zh)
const here = computed(() => lesson(props.pageId, en.value))
// The glossary has its own permanent link below the chapters.
const chapterGroups = chapters.map(([zh, english, ids]) => [
  zh,
  english,
  ids.filter((id) => id !== 'glossary'),
])
const titles = new Map(pages.map(([id, zh, english]) => [id, [zh, english]]))
const label = (id) => titles.get(id)[+en.value]
const section = computed(() => chapters.find((c) => c[2].includes(props.pageId)))
const url = (id) =>
  withBase('/' + link(id, en.value)) +
  (id === 'plan' ? '?stage=new' : id === 'measure' && props.pageId === 'unbox' ? '?scope=host' : '')
const article = ref(null),
  menus = ref(null),
  index = ref(null),
  outline = ref(null),
  popup = ref(null)
const ready = ref(false),
  open = ref('')
const headings = ref([]),
  active = ref(''),
  progress = ref(0)
let nodes = [],
  observer,
  resize,
  frame = 0
function position() {
  frame = 0
  const line = 156
  let found = ''
  for (const n of nodes) if (n.getBoundingClientRect().top <= line) found = n.id
  const span = document.documentElement.scrollHeight - innerHeight
  // At the end of a short section the browser may run out of space to align its heading.
  if (scrollY >= span - 1 && nodes.length) {
    const hash = hashId()
    const target = nodes.find((n) => n.id === hash)
    if (
      target &&
      target.getBoundingClientRect().top >= parseFloat(getComputedStyle(target).scrollMarginTop) - 1
    )
      found = target.id
    else if (span > 0) found = nodes.at(-1).id
  }
  active.value = found || nodes[0]?.id || ''
  progress.value = span > 0 ? Math.min(1, Math.max(0, scrollY / span)) : 0
}
function requestPosition() {
  if (!frame) frame = requestAnimationFrame(position)
}
function indexHeadings() {
  if (!article.value) return
  nodes = Array.from(article.value.querySelectorAll('h2[id]')).filter(
    (el) => el.getClientRects().length > 0,
  )
  headings.value = nodes.map((n) => ({
    id: n.id,
    label: n.textContent
      .replace(/\u200b/g, '')
      .replace(/\s*#\s*$/, '')
      .trim(),
  }))
  requestPosition()
}
// Scroll only the list, never the article or the browser window.
function showCurrent(list) {
  if (!list?.clientHeight) return
  const item = list.querySelector('[aria-current]')
  if (!item?.offsetHeight) return
  const top = item.offsetTop - list.scrollTop
  if (top < 0 || top + item.offsetHeight > list.clientHeight)
    list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2
}
watch(active, () => showCurrent(outline.value), { flush: 'post' })
function dismiss(focus = false) {
  if (focus)
    menus.value?.querySelector('button[aria-expanded="true"]')?.focus({ preventScroll: true })
  open.value = ''
}
async function toggle(name) {
  if (open.value === name) return dismiss()
  open.value = name
  await nextTick()
  const panel = name === 'chapters' ? index.value : outline.value
  const current = panel?.querySelector('[aria-current]')
  const group = current?.closest('details')
  if (group) group.open = true
  showCurrent(panel)
}
function leaveMenus(event) {
  if (event.relatedTarget && !menus.value?.contains(event.relatedTarget)) dismiss()
}
function reflow() {
  if (menus.value?.querySelector('button')?.offsetWidth === 0) dismiss()
  indexHeadings()
  nextTick(() => {
    showCurrent(index.value)
    showCurrent(outline.value)
  })
}
function jump(event, id) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
  dismiss()
  nextTick(() => {
    const node = document.getElementById(id)
    if (node) {
      node.setAttribute('tabindex', '-1')
      node.focus({ preventScroll: true })
      node.scrollIntoView({ block: 'start' })
      // Two adjacent links can land on the same final scroll position.
      requestPosition()
    }
  })
}
function outside(e) {
  if (open.value && !menus.value?.contains(e.target)) dismiss()
}
function hashId() {
  try {
    return decodeURIComponent(location.hash.slice(1))
  } catch {
    return ''
  }
}
function reveal() {
  requestPosition()
  if (!location.hash) return
  const target = document.getElementById(hashId())
  const detail = target?.closest('details')
  if (detail && !detail.open) {
    detail.open = true
    nextTick(() => target.scrollIntoView({ block: 'start' }))
  }
}
onMounted(() => {
  ready.value = true
  reflow()
  observer = new MutationObserver(indexHeadings)
  observer.observe(article.value, { subtree: true, childList: true, characterData: true })
  resize = new ResizeObserver(requestPosition)
  resize.observe(article.value)
  window.addEventListener('scroll', requestPosition, { passive: true })
  window.addEventListener('resize', reflow)
  window.addEventListener('hashchange', reveal)
  document.addEventListener('pointerdown', outside)
  reveal()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  resize?.disconnect()
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', requestPosition)
  window.removeEventListener('resize', reflow)
  window.removeEventListener('hashchange', reveal)
  document.removeEventListener('pointerdown', outside)
})
</script>

<template>
  <div class="lesson" :class="{ night }" @click="popup?.explain($event)">
    <div class="read-progress" :style="{ transform: 'scaleX(' + progress + ')' }"></div>
    <div class="read-grid read-width">
      <div ref="menus" class="read-side" @keydown.esc="dismiss(true)" @focusout="leaveMenus">
        <button
          class="read-toggle"
          :disabled="!ready"
          :aria-expanded="open === 'chapters'"
          aria-controls="read-index"
          @click="toggle('chapters')"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M2 4q4-2 8 0 4-2 8 0v12q-4-2-8 0-4-2-8 0zM10 4v12" />
          </svg>
          {{ t('全部章节', 'All chapters') }}
        </button>
        <nav
          ref="index"
          id="read-index"
          class="read-index"
          :class="{ open: open === 'chapters' }"
          :aria-label="t('全部章节', 'All chapters')"
        >
          <strong class="read-label">{{ t('全部章节', 'All chapters') }}</strong>
          <details
            v-for="group in chapterGroups"
            :key="group[1]"
            class="read-chapters"
            :open="group[2].includes(pageId)"
          >
            <summary>{{ group[+en] }}</summary>
            <a
              v-for="id in group[2]"
              :key="id"
              :aria-current="id === pageId ? 'page' : undefined"
              :href="url(id)"
              @click="dismiss()"
              >{{ label(id) }}</a
            >
          </details>
          <a class="read-dictionary" :href="url('glossary')" @click="dismiss()">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 5C7 3 4 3 2 4v12c3-1 5-1 8 1 3-2 5-2 8-1V4c-3-1-5-1-8 1v12" />
            </svg>
            {{ t('VPS 小词典', 'VPS Glossary') }}<span aria-hidden="true">→</span>
          </a>
        </nav>
        <template v-if="headings.length">
          <button
            class="read-toggle"
            :aria-expanded="open === 'outline'"
            aria-controls="read-outline"
            @click="toggle('outline')"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 5h1m3 0h10M3 10h1m3 0h10M3 15h1m3 0h7" />
            </svg>
            {{ t('本页目录', 'On this page') }}
          </button>
          <nav
            ref="outline"
            class="read-outline"
            id="read-outline"
            :class="{ open: open === 'outline' }"
            :aria-label="t('本页目录', 'On this page')"
          >
            <strong class="read-label">{{ t('本页目录', 'On this page') }}</strong>
            <a
              v-for="h in headings"
              :key="h.id"
              :aria-current="h.id === active ? 'location' : undefined"
              :href="'#' + h.id"
              @click="jump($event, h.id)"
              >{{ h.label }}</a
            >
          </nav>
        </template>
      </div>
      <header class="read-head">
        <div class="crumbs">
          <a :href="withBase(en ? '/en/' : '/')">{{ t('首页', 'Home') }}</a
          ><span>/</span>{{ section[+en] }}<span>/</span>{{ label(pageId) }}
        </div>
        <div class="read-title"><slot name="heading" /></div>
        <p><TermText :text="here.intro" /></p>
      </header>
      <article class="read-main">
        <nav
          v-if="pageId === 'beginner-walkthrough'"
          class="skip-to"
          :aria-label="t('选择起点', 'Choose a starting point')"
        >
          <a href="#access">{{ t('已买好，去登录', 'I have a VPS') }} ↓</a>
          <a href="#verify">{{ t('已连上，去检查', 'Already connected') }} ↓</a>
        </nav>
        <div ref="article" class="vp-doc"><slot /></div>
        <div class="read-after">
          <a :href="url(here.next)"
            ><small>{{ t('接下来', 'Up next') }}</small
            ><strong>{{ lesson(here.next, en).title }} →</strong></a
          >
          <a v-if="routes.some((r) => r.id === pageId)" :href="url('diagnose')"
            >{{ t('查看更多排障问题', 'Other symptoms') }} →</a
          >
          <a
            v-else
            :href="
              url('assistant') +
              '?stage=' +
              (['diagnose', 'faq', 'hysteria-timeout', 'global-ip-leak', 'failover-test'].includes(
                pageId,
              )
                ? 'fix'
                : pageId === 'buy'
                  ? 'buy'
                  : 'new')
            "
            >{{ t('让 AI 带我做', 'Ask AI for help') }} ↗</a
          >
        </div>
      </article>
    </div>
    <WordPopup ref="popup" :en="en" :url="url('glossary')" />
  </div>
</template>
