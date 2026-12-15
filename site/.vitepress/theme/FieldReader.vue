<script setup>
import { night } from './ReadingMode.vue'
import WordPopup from './WordPopup.vue'
import TermText from './TermText.vue'
import { computed, onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import { useData, withBase } from 'vitepress'
import { chapters, lesson } from '../../reading.mjs'
import { routes } from '../../../knowledge/routes.mjs'
import { link } from '../../coach.mjs'
const props = defineProps({ pageId: String })
const { lang } = useData()
const en = computed(() => lang.value === 'en')
const t = (zh, english) => (en.value ? english : zh)
const here = computed(() => lesson(props.pageId, en.value))
const section = computed(() => chapters.find((c) => c[2].includes(props.pageId)))
const url = (id) =>
  withBase('/' + link(id, en.value)) +
  (id === 'plan' ? '?stage=new' : id === 'measure' && props.pageId === 'unbox' ? '?scope=host' : '')
const article = ref(null),
  mobile = ref(null),
  opener = ref(null),
  popup = ref(null)
const ready = ref(false),
  all = ref(false),
  open = ref(false)
const headings = ref([]),
  hasWords = ref(false),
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
  active.value = found || nodes[0]?.id || ''
  const span = document.documentElement.scrollHeight - innerHeight
  progress.value = span > 0 ? Math.min(1, Math.max(0, scrollY / span)) : 0
}
function requestPosition() {
  if (!frame) frame = requestAnimationFrame(position)
}
function indexHeadings() {
  if (!article.value) return
  hasWords.value = !!article.value.closest('.lesson')?.querySelector('a.term-mark')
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
function dismiss(focus = false) {
  open.value = false
  if (focus) opener.value?.focus()
}
function jump(id) {
  dismiss()
  nextTick(() => {
    const node = document.getElementById(id)
    if (node) {
      node.setAttribute('tabindex', '-1')
      node.focus({ preventScroll: true })
      node.scrollIntoView({ block: 'start' })
    }
  })
}
function outside(e) {
  if (open.value && !mobile.value?.contains(e.target)) dismiss()
}
function reveal() {
  if (!location.hash) return
  let id
  try {
    id = decodeURIComponent(location.hash.slice(1))
  } catch {
    return
  }
  const target = document.getElementById(id)
  const detail = target?.closest('details')
  if (detail && !detail.open) {
    detail.open = true
    nextTick(() => target.scrollIntoView({ block: 'start' }))
  }
}
onMounted(() => {
  ready.value = true
  indexHeadings()
  observer = new MutationObserver(indexHeadings)
  observer.observe(article.value, { subtree: true, childList: true, characterData: true })
  resize = new ResizeObserver(requestPosition)
  resize.observe(article.value)
  window.addEventListener('scroll', requestPosition, { passive: true })
  window.addEventListener('resize', indexHeadings)
  window.addEventListener('hashchange', reveal)
  document.addEventListener('pointerdown', outside)
  reveal()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  resize?.disconnect()
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', requestPosition)
  window.removeEventListener('resize', indexHeadings)
  window.removeEventListener('hashchange', reveal)
  document.removeEventListener('pointerdown', outside)
})
</script>

<template>
  <div class="lesson" :class="{ night }" @click="popup?.explain($event)">
    <div class="read-progress" :style="{ transform: 'scaleX(' + progress + ')' }"></div>
    <header class="read-head read-width">
      <div class="crumbs">
        <a :href="withBase(en ? '/en/' : '/')">{{ t('首页', 'Home') }}</a
        ><span>/</span>{{ section[+en] }}
      </div>
      <div class="read-title"><slot name="heading" /></div>
      <p><TermText :text="here.intro" /></p>
    </header>
    <div class="read-grid read-width">
      <aside ref="mobile" class="read-side" @keydown.esc="dismiss(true)">
        <div class="read-utils">
          <button
            ref="opener"
            class="read-show"
            :disabled="!ready"
            :aria-expanded="open"
            aria-controls="read-index"
            @click="open = !open"
          >
            <svg viewBox="0 0 20 20"><path d="M3 5h14M3 10h14M3 15h9" /></svg
            >{{ t('目录', 'Index') }}
          </button>
          <span class="read-current" v-if="progress > 0.025">{{
            headings.find((h) => h.id === active)?.label
          }}</span>
          <span class="read-current" v-else-if="hasWords">{{
            t('点虚线词看解释', 'Tap underlined terms')
          }}</span>
        </div>
        <nav
          class="read-index"
          id="read-index"
          :class="{ open }"
          :aria-label="t('阅读导航', 'Reading navigation')"
        >
          <div class="read-switch">
            <button :aria-pressed="!all" @click="all = false">
              {{ t('本页目录', 'On this page') }}
            </button>
            <button :aria-pressed="all" @click="all = true">
              {{ t('全部章节', 'All chapters') }}
            </button>
          </div>
          <template v-if="!all">
            <a
              v-for="h in headings"
              :key="h.id"
              :aria-current="h.id === active ? 'location' : undefined"
              :href="'#' + h.id"
              @click="jump(h.id)"
              >{{ h.label }}</a
            >
            <a v-if="!headings.length" :href="url('beginner-walkthrough')"
              >{{ t('从头读新手教程', 'Read the walkthrough') }} →</a
            >
          </template>
          <template v-else>
            <div v-for="group in chapters" :key="group[1]" class="read-chapters">
              <strong>{{ group[+en] }}</strong>
              <a
                v-for="id in group[2]"
                :key="id"
                :aria-current="id === pageId ? 'page' : undefined"
                :href="url(id)"
                @click="dismiss()"
                >{{ lesson(id, en).title }}</a
              >
            </div>
          </template>
          <a v-if="!all" class="read-dictionary" :href="url('glossary')" @click="dismiss()">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 5C7 3 4 3 2 4v12c3-1 5-1 8 1 3-2 5-2 8-1V4c-3-1-5-1-8 1v12" />
            </svg>
            {{ t('VPS 小词典', 'VPS Glossary') }}<span aria-hidden="true">→</span>
          </a>
        </nav>
      </aside>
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
