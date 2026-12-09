import DefaultTheme from 'vitepress/theme'
import {h} from 'vue'
import {useData,withBase} from 'vitepress'
import Atlas from './Atlas.vue'
import Diagnosis from './Diagnosis.vue'
import Guide from './Guide.vue'
import './style.css'
import './guide.css'
const MobileLanguage = {setup(){
  const {page,lang}=useData()
  return ()=>{
    const en=lang.value==='en'
    const path=page.value.relativePath.replace(/^en\//,'').replace(/^index\.md$/,'').replace(/\.md$/,'.html')
    return h('a',{class:'mobile-lang',href:withBase((en?'/':'/en/')+path)},en?'中文':'EN')
  }
}}
export default {
  extends:DefaultTheme,
  Layout:()=>h(DefaultTheme.Layout,null,{
    'nav-bar-title-before':()=>h('span',{class:'stamp'},h('img',{src:withBase('/relay.webp'),alt:''})),
    'nav-bar-content-after':()=>h(MobileLanguage)
  }),
  enhanceApp({app}){app.component('Guide',Guide);app.component('Atlas',Atlas);app.component('Diagnosis',Diagnosis)}
}
