<script setup>
import { night } from './ReadingMode.vue'
import WordPopup from './WordPopup.vue'
import ReaderHelp from './ReaderHelp.vue'
import TermText from './TermText.vue'
import { computed, onMounted, onBeforeUnmount, ref, nextTick, watch, provide } from 'vue'
import { useData, withBase } from 'vitepress'
import { chapters, lesson } from '../../reading.mjs'
import { start, guideId, stepIndex } from '../../start.mjs'
import { pages, repo } from '../../catalog.mjs'
import { routes } from '../../../knowledge/routes.mjs'
import { link } from '../../coach.mjs'
const props = defineProps({ pageId: String })
const { lang } = useData()
const en = computed(() => lang.value === 'en')
const t = (zh, english) => (en.value ? english : zh)
const here = computed(() => lesson(props.pageId, en.value))
// The glossary has its own permanent link below the chapters.
const chapterGroups = chapters.slice(1).map(([zh, english, ids]) => [
  zh,
  english,
  ids.filter((id) => id !== 'glossary'),
])
const titles = new Map(pages.map(([id, zh, english]) => [id, [zh, english]]))
const label = (id) => titles.get(id)[+en.value]
const tool = computed(() => ['glossary', 'assistant'].includes(props.pageId))
const assistantHeading = ref('')
provide('assistantHeading', assistantHeading)
const isGuide = computed(() => props.pageId === guideId)
const shopping = ref(false)
provide('guideShopping', shopping)
const stage = computed(() => props.pageId === 'measure' && shopping.value ? 0 : stepIndex(props.pageId))
const section = computed(() => chapters.find((c) => c[2].includes(props.pageId)))
const url = (id) =>
  withBase('/' + link(id, en.value)) +
  (id === 'plan' ? '?stage=new' : id === 'measure' && props.pageId === 'unbox' ? '?scope=host' : id === 'measure' && props.pageId === 'buy' ? '?scope=buy' : '')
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
const stepHref = (id) => (isGuide.value ? '' : url(guideId)) + '#' + id
// Follow the next hands-on article. Keep the five-step overview in the header.
const groupOpen = (group, i) => group[2].includes(props.pageId) || i < 3
let nodes = [],
  observer,
  resize,
  frame = 0
function position() {
  frame = 0
  // VitePress hash navigation leaves 134px above headings, including on desktop.
  const line = props.pageId === 'glossary' && nodes.length
    ? parseFloat(getComputedStyle(nodes[0]).scrollMarginTop) + 16
    : 156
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
  const item = list.querySelector('[aria-current="location"]') || list.querySelector('[aria-current]')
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
  const current = panel?.querySelector('[aria-current="location"]') || panel?.querySelector('[aria-current]')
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
  observer.observe(article.value, {
    subtree: true, childList: true, characterData: true,
    // Glossary filters use v-show. Hidden categories must leave the outline too.
    ...(props.pageId === 'glossary' ? { attributes: true, attributeFilter: ['style'] } : {}),
  })
  resize = new ResizeObserver(requestPosition)
  resize.observe(article.value)
  article.value.addEventListener('toggle', indexHeadings, true)
  window.addEventListener('scroll', requestPosition, { passive: true })
  window.addEventListener('resize', reflow)
  window.addEventListener('hashchange', reveal)
  document.addEventListener('pointerdown', outside)
  reveal()
})
onBeforeUnmount(() => {
  article.value?.removeEventListener('toggle', indexHeadings, true)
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
  <div class="lesson" :class="{ night, walkthrough: isGuide, 'ai-reader': pageId === 'assistant' }" @click="popup?.explain($event)">
    <div class="read-progress" :style="{ transform: 'scaleX(' + progress + ')' }"></div>
    <div class="read-grid read-width">
      <div ref="menus" class="read-side" @keydown.esc="dismiss(true)" @focusout="leaveMenus">
        <button
          class="read-toggle"
          :disabled="!ready"
          :aria-expanded="open === 'chapters'"
          :aria-label="t('全部章节', 'All chapters')"
          aria-controls="read-index"
          @click="toggle('chapters')"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M2 4q4-2 8 0 4-2 8 0v12q-4-2-8 0-4-2-8 0zM10 4v12" />
          </svg>
          <span class="chapter-name">{{ t('章节', 'Guide') }}</span>
        </button>
        <nav
          ref="index"
          id="read-index"
          class="read-index"
          :class="{ open: open === 'chapters' }"
          :aria-label="t('全部章节', 'All chapters')"
        >
          <a class="route-heading" :href="url(guideId)" :aria-current="isGuide ? 'page' : undefined" @click="dismiss()">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 4.5c2.5-.8 5-.6 7 1 2-1.6 4.5-1.8 7-1v11c-2.4-.9-5-.6-7 1-2-1.6-4.6-1.9-7-1zM10 5.5v11"/>
            </svg>
            {{ t('快速入门', 'Quick start') }}
          </a>
          <details
            v-for="(group,i) in chapterGroups"
            :key="group[1]"
            class="read-chapters"
            :open="groupOpen(group,i)"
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
          <a class="read-dictionary" :aria-current="pageId === 'glossary' ? 'page' : undefined" :href="url('glossary')" @click="dismiss()">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 5C7 3 4 3 2 4v12c3-1 5-1 8 1 3-2 5-2 8-1V4c-3-1-5-1-8 1v12" />
            </svg>
            {{ t('VPS 小词典', 'VPS Glossary') }}<span aria-hidden="true">→</span>
          </a>
        </nav>
        <div class="read-utils">
          <a :href="withBase('/' + link(pageId,!en))" :lang="en ? 'zh-CN' : 'en'">
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><ellipse cx="10" cy="10" rx="3.5" ry="8"/><path d="M2 10h16"/></svg>
            {{ t('English', '简体中文') }}
          </a>
          <a :href="repo" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </div>
        <template v-if="headings.length">
          <button
            class="read-toggle"
            :aria-expanded="open === 'outline'"
            :aria-label="t('本页目录', 'On this page')"
            aria-controls="read-outline"
            @click="toggle('outline')"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 5h1m3 0h10M3 10h1m3 0h10M3 15h1m3 0h7" />
            </svg>
            <span class="section-name">{{ headings.find(h=>h.id===active)?.label || t('本页目录', 'On this page') }}</span>
          </button>
          <nav
            ref="outline"
            class="read-outline"
            id="read-outline"
            :class="{ open: open === 'outline' }"
            :aria-label="t('本页目录', 'On this page')"
          >
            <strong class="read-label">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h12M2 15h7"/></svg>
              {{ t('本页目录', 'On this page') }}
            </strong>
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
          <a v-if="stage>=0" :href="stepHref(start[stage].id)">
            {{ t('第 ' + (stage+1) + ' 步', 'Step ' + (stage+1)) }} · {{ start[stage].title[+en] }}
          </a>
          <span v-else>{{ section[+en] }}</span>
        </div>
        <div class="read-title">
          <h1 v-if="assistantHeading">{{ assistantHeading }}</h1>
          <slot v-else name="heading" />
        </div>
        <p><TermText :text="here.intro" /></p>
        <div v-if="isGuide" class="guide-byline">
          <a :href="url('assistant') + '?stage=quick'">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m9 4 2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM15 2v5m-2.5-2.5h5"/></svg>
            {{ t('让 AI 带我开始','Start with AI') }}
          </a>
        </div>
        <StepPrompt v-else-if="!tool" :page-id="pageId" :section="headings.find(h=>h.id===active)?.label" :anchor="active" />
      </header>
      <article class="read-main">
        <div ref="article" :class="tool ? 'read-tool' : 'vp-doc'"><slot /></div>
        <ReaderHelp :page-id="pageId" :key="pageId" />
        <div class="read-after">
          <a v-if="pageId==='measure' && shopping" :href="url('buy')+'#needs'">
            <small>{{ t('买前测线后', 'After testing a candidate') }}</small>
            <strong>{{ t('看两年总价和退款条件', 'Check renewal costs and refunds') }} →</strong>
          </a>
          <a v-else-if="pageId === 'buy'" :href="url('measure')">
            <small>{{ t('有商家允许测试的地址', 'With an approved test address') }}</small>
            <strong>{{ t('买前测一次晚高峰', 'Test busy hours before buying') }} →</strong>
          </a>
          <a v-else-if="isGuide" :href="url('report')">
            <small>{{ t('完成连接测试后', 'After testing your connection') }}</small>
            <strong>{{ t('保存自己的验收报告', 'Save your test report') }} →</strong>
          </a>
          <a v-else :href="url(here.next)"
            ><small>{{ pageId === 'report' ? t('可选 · 继续观察', 'Optional follow-up') : t('接下来', 'Up next') }}</small
            ><strong>{{ lesson(here.next, en).title }} →</strong></a
          >
          <a v-if="pageId === 'buy' || (pageId === 'measure' && shopping)" :href="url('unbox')">
            {{ t('已经买好？先登录', 'Already bought one? Sign in') }} →
          </a>
          <a v-if="routes.some((r) => r.id === pageId)" :href="url('diagnose')"
            >{{ t('查看更多排障问题', 'Other symptoms') }} →</a
          >
        </div>
      </article>
    </div>
    <WordPopup ref="popup" :en="en" :url="url('glossary')" />
  </div>
</template>
