import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import { useData, withBase } from 'vitepress'
import Atlas from './Atlas.vue'
import Diagnosis from './Diagnosis.vue'
import Guide from './Guide.vue'
import './style.css'
import './guide.css'
import './instrument.css'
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
        { class: 'mobile-lang', href: withBase((en ? '/' : '/en/') + path) },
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
        h('img', { class: 'stamp', src: withBase('/icon.png'), alt: '' }),
      'nav-bar-content-after': () => h(MobileLanguage),
    }),
  enhanceApp({ app, router }) {
    // A pending VitePress outline scroll callback can outlive its marker when
    // leaving a document for the standalone assistant. Load that page afresh.
    if (typeof window !== 'undefined')
      router.onBeforeRouteChange = (href) => {
        const next = new URL(href, location.href)
        if (
          next.origin === location.origin &&
          next.pathname !== location.pathname &&
          /\/assistant(?:\.html)?$/.test(next.pathname)
        ) {
          location.assign(next.href)
          return false
        }
      }
    app.component('Guide', Guide)
    app.component('Atlas', Atlas)
    app.component('Diagnosis', Diagnosis)
  },
}
