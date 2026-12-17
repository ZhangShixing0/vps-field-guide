import StepPrompt from './StepPrompt.vue'
import ReadingMode from './ReadingMode.vue'
import MonitorPage from './MonitorPage.vue'
import AssistantPage from './AssistantPage.vue'
import GlossaryPage from './GlossaryPage.vue'
import DefaultTheme from 'vitepress/theme'
import { h, ref } from 'vue'
import { fixUrl } from '../../support.mjs'
import { profiles } from '../../assistant.mjs'
import { useData, withBase } from 'vitepress'
import FieldReader from './FieldReader.vue'
import Atlas from './Atlas.vue'
import TroublePath from './TroublePath.vue'
import CaseIndex from './CaseIndex.vue'
import WeekPlan from './WeekPlan.vue'
import FollowUp from './FollowUp.vue'
import './trouble.css'
import Diagnosis from './Diagnosis.vue'
import Guide from './Guide.vue'
import BuyIntro from './BuyIntro.vue'
import './style.css'
import './guide.css'
import './instrument.css'
import './reading.css'
import './glossary.css'
import './edition.css'
import './library.css'
// The URL can change before the translated glossary and its language link are ready.
const switchingGlossary = ref(false)
const MobileLanguage = {
  setup() {
    const { page, lang } = useData()
    return () => {
      const en = lang.value === 'en'
      const path = page.value.relativePath
        .replace(/^en\//, '')
        .replace(/^index\.md$/, '')
        .replace(/\.md$/, '.html')
      return h(
        'a',
        {
          class: 'mobile-lang',
          href: switchingGlossary.value ? undefined : withBase((en ? '/' : '/en/') + path),
          'aria-disabled': switchingGlossary.value || undefined,
          'aria-busy': switchingGlossary.value || undefined,
        },
        en ? '中文' : 'EN',
      )
    }
  },
}
export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'nav-bar-title-before': () =>
        h('img', { class: 'stamp', src: withBase('/relay-mark.svg'), width: 34, height: 34, alt: '' }),
      'nav-bar-content-after': () => [h(ReadingMode), h(MobileLanguage)],
    }),
  enhanceApp({ app, router }) {
    app.component('StepPrompt', StepPrompt)
    // A pending VitePress outline scroll callback can outlive its marker when
    // leaving a document for the standalone assistant. Load that page afresh.
    if (typeof window !== 'undefined')
      router.onBeforeRouteChange = async (href) => {
        const next = new URL(href, location.href)
        // The glossary uses the same term IDs in both languages.
        if (
          next.origin === location.origin &&
          next.pathname !== location.pathname &&
          next.pathname.endsWith('/glossary.html') &&
          location.pathname.endsWith('/glossary.html') &&
          location.hash &&
          !next.hash
        ) {
          switchingGlossary.value = true
          try {
            await router.go(href + location.hash)
          } finally {
            switchingGlossary.value = false
          }
          return false
        }
        if (
          next.origin === location.origin &&
          next.pathname !== location.pathname &&
          /\/assistant(?:\.html)?$/.test(next.pathname)
        ) {
          // Language links normally omit the query. Transfer only a known
          // task and a validated comparison, never the full incoming URL.
          if (location.pathname.endsWith('/assistant.html') && !next.search && !next.hash) {
            const stage = document.querySelector('.ac-topics button[aria-pressed="true"]')?.dataset
              .choice
            const params = new URLSearchParams(location.search)
            if (stage === 'fix') {
              next.search = fixUrl(() => '', params.get('issue'), params.get('result'))
              if (document.querySelector('.ac-terminal[aria-pressed="true"]'))
                next.search = '?stage=fix&symptom=terminal'
            } else if (['buy', 'new', 'quick', 'week', 'verify', 'monitor'].includes(stage)) {
              next.searchParams.set('stage', stage)
              const profile = document.querySelector('[data-profile]')?.value
              if (stage === 'new' && profile !== 'setup' && profiles.includes(profile))
                next.searchParams.set('profile', profile)
            }
          }
          location.assign(next.href)
          return false
        }
      }
    app.component('FieldReader', FieldReader)
    app.component('GlossaryPage', GlossaryPage)
    app.component('MonitorPage', MonitorPage)
    app.component('AssistantPage', AssistantPage)
    app.component('Guide', Guide)
    app.component('BuyIntro', BuyIntro)
    app.component('Atlas', Atlas)
    app.component('CaseIndex', CaseIndex)
    app.component('WeekPlan', WeekPlan)
    app.component('FollowUp', FollowUp)
    app.component('TroublePath', TroublePath)
    app.component('Diagnosis', Diagnosis)
  },
}
