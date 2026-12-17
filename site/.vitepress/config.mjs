import {addTermLinks} from '../term-markdown.mjs'
process.env.VITE_MONITOR_WINDOWS=process.env.VFG_MONITOR_EXE?'1':'0'
process.env.VITE_WINDOWS_LOCAL=process.platform==='win32'?'1':'0'
import {defineConfig} from 'vitepress'
import {fileURLToPath} from 'node:url'
import {groups,origin,base,repo} from '../catalog.mjs'
function locale(en){
 const path=en?'/en/':'/',t=(a,b)=>en?b:a
 return {label:t('简体中文','English'),lang:t('zh-CN','en'),link:path,description:t('VPS 自建 VPN 新手指南。比较晚高峰测线结果，跟着 AI 部署，验收主备切换，排查 FlClash 出口和 Hysteria 2 超时。','Choose a VPS, test peak hours, and set up a self-hosted VPN with AI. Verify failover, check FlClash exits and diagnose Hysteria 2 timeouts.'),themeConfig:{
 nav:[['beginner-walkthrough',t('在线阅读','Guide')],['buy',t('选购','Buy')],['assistant',t('AI 部署','AI setup')],['diagnose',t('故障排查','Troubleshoot')],['report',t('我的验收','Report')]].map(([id,text])=>({text,link:path+id})),
 sidebar:groups.map(([title,...rows])=>({text:title[+en],items:rows.map(([id,a,b])=>({text:t(a,b),link:path+id}))})),
 outline:{level:[2,3],label:t('本页目录','On this page')},docFooter:{prev:t('上一篇','Previous'),next:t('下一篇','Next')},sidebarMenuLabel:t('目录','Menu'),returnToTopLabel:t('返回顶部','Back to top'),langMenuLabel:t('切换语言','Language'),skipToContentLabel:t('跳到正文','Skip to content'),
 footer:{message:t('地球轮廓数据来自 Natural Earth · 仅在获授权的网络上测试','Map data from Natural Earth · Test only on authorized networks')}
 }}
}
export default defineConfig({
 markdown:{config:addTermLinks},
 head:[['link',{rel:'icon',type:'image/png',sizes:'32x32',href:base+'relay-32.png'}],['link',{rel:'icon',type:'image/svg+xml',sizes:'any',href:base+'relay-mark.svg'}],['link',{rel:'apple-touch-icon',href:base+'relay-180.png'}]],title:'VPS Field Guide',base,srcDir:'pages',appearance:false,locales:{root:locale(false),en:locale(true)},
 vite:{publicDir:fileURLToPath(new URL('../public',import.meta.url))},
 sitemap:{hostname:origin+base},
 themeConfig:{socialLinks:[{icon:'github',link:repo}],search:{provider:'local',options:{locales:{root:{translations:{button:{buttonText:'搜索手册',buttonAriaLabel:'搜索手册'},modal:{noResultsText:'没有找到相关内容',resetButtonTitle:'清空',footer:{selectText:'选择',navigateText:'移动',closeText:'关闭'}}}}},miniSearch:{options:{tokenize:s=>s.toLowerCase().match(/[\u3400-\u9fff]|[a-z0-9]+/g)||[]},searchOptions:{prefix:true,boost:{title:5,titles:3}}}}}},
 transformPageData(p){if(p.relativePath==='404.md')return
 const path=p.relativePath.replace(/^en\//,'').replace(/index\.md$/,'').replace(/\.md$/,'.html'),url=origin+base,canonical=url+(p.relativePath.startsWith('en/')?'en/':'')+path
 p.frontmatter.head=[['link',{rel:'canonical',href:canonical}],...['zh-CN','en','x-default'].map(l=>['link',{rel:'alternate',hreflang:l,href:url+(l==='en'?'en/':'')+path}]),['meta',{property:'og:image',content:url+(path==='monitor.html'?'monitor':'guide')+(p.relativePath.startsWith('en/')?'.en.png':'.png')}],['meta',{property:'og:title',content:p.title+' · VPS Field Guide'}]]
 }
})
