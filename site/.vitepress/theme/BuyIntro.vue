<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import Guide from './Guide.vue'

const { lang } = useData()
const en = computed(() => lang.value === 'en')
const t = (zh, english) => en.value ? english : zh
const tools = ref(null)
const opened = ref(false)
// Mount the comparison workspace only on request. Reading alone must not change the active VPS.
function revealTool() {
  if (/^#(needs|compare|ask|decision|import|dates|checks)$/.test(location.hash)) {
    tools.value.open = true
    opened.value = true
  }
}
onMounted(() => {
  revealTool()
  window.addEventListener('hashchange', revealTool)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', revealTool))
</script>

<template>
  <section class="buy-pick" aria-labelledby="find-plans">
    <div class="buy-kicker">{{ t('推荐工具', 'Recommended tool') }}</div>
    <h2 id="find-plans">XBuding VPS</h2>
    <p>{{ t(
      '布丁（@lengs4189）维护的独立比价网站。按预算和地区筛选，再看哪条线路适合你家的宽带。',
      'An independent VPS comparison site by 布丁 (@lengs4189). Filter by budget and region, then check routes for your internet provider.'
    ) }}</p>
    <a class="visit-market" href="https://vps.xbuding.com/" target="_blank" rel="noopener noreferrer" aria-describedby="market-note">
      {{ t('去 XBuding 看套餐', 'Browse plans on XBuding') }}
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11" stroke="currentColor" stroke-width="2" fill="none"/></svg>
    </a>
    <small id="market-note">{{ t('该站部分链接含推广返佣，价格以商家官网为准。','Some links on XBuding earn commissions. Confirm prices with the provider.') }}</small>
    <svg class="buy-art" viewBox="0 0 200 200" fill="none" aria-hidden="true" focusable="false">
      <g stroke="#57978e" opacity=".44" stroke-width="1">
        <path d="M1 150l161-80m-159 105 198-98M18 191l182-91M42 200l158-78M2 100l180 92M2 124l146 74M14 82l186 95M40 72l160 81" />
      </g>
      <path d="m7 123 37-19 55 28 53-27 26 13 20-10" stroke="#84e1c2" stroke-width="2" />
      <circle cx="7" cy="123" r="4" fill="#122b30" stroke="#80eac0" stroke-width="2" />
      <path d="m35 144 65 33 65-33-65-33Z" fill="#082024" opacity=".76"/>
      <g v-for="n in [2,1,0]" :key="n" :transform="'translate(0 '+(n*23)+')'" stroke-linejoin="round" stroke-width="1.5">
        <path d="m43 69 57-29 57 29-57 29Z" :fill="n ? '#32605e':'#7acaae'" stroke="#9de6c8"/>
        <path d="M43 69v16l57 29V98Z" fill="#193e40" stroke="#79bcaa"/>
        <path d="M157 69v16l-57 29V98Z" fill="#205350" stroke="#84c9b1"/>
        <path d="m50 80 16 8" stroke="#92e5c8" stroke-width="3"/>
        <path d="m81 94 10 5" stroke="#9bd5be" stroke-dasharray="1.4 2.3" stroke-width="4"/>
        <circle cx="148" cy="82" r="2.3" :fill="n===0?'#ffb16b':'#98facc'" />
      </g>
      <path d="m69 69 31-16 31 16-31 16Z" fill="#468579" stroke="#b8efd0"/>
      <path d="m86 69 14-7 14 7-14 7Z" fill="#184c48" />
      <path d="M100 68V39l35-18h32" stroke="#ffd3a4" stroke-dasharray="4 4" stroke-width="2"/>
      <g fill="#ffb16b" stroke="#152e2d" stroke-width="2"><circle cx="100" cy="69" r="4.5"/><circle cx="167" cy="21" r="5"/></g>
    </svg>
  </section>

  <section class="buy-review" aria-labelledby="before-paying">
    <h2 id="before-paying">{{ t('下单前，确认两件事','Before you pay') }}</h2>
    <p><strong>{{ t('续费和流量','Renewal and data limits') }}</strong>{{ t('问清下一次续费多少钱、上传和下载是否都计入月流量。','Check the renewal price and whether both uploads and downloads count toward your allowance.') }}</p>
    <p><strong>{{ t('晚高峰表现','Evening performance') }}</strong>{{ t('向商家要同线路的测试地址和测试许可，再用家里的网络','Ask for a test address on the same route and permission to ') }}<a :href="withBase((en ? '/en/' : '/') + 'measure.html?scope=buy')">{{ t('晚上测一次','test it from home in the evening') }}</a>{{ t('。没有测试地址，就先确认退款条件。','. If none is available, check the refund terms first.') }}</p>
  </section>

  <details ref="tools" id="needs" class="buy-more" @toggle="opened = $event.target.open">
    <summary>{{ t('已有备选套餐？展开对比价格和流量', 'Have a shortlist? Compare costs and data limits') }}</summary>
    <Guide v-if="opened" mode="buy" />
  </details>
</template>

<style scoped>
.buy-pick {
  position: relative;
  isolation: isolate;
  border-radius: 16px;
  padding: 26px 30% 22px 28px;
  color: #eefbf7;
  background: radial-gradient(ellipse at 95% 45%, #1b5050, transparent 53%), linear-gradient(112deg, #0a2028, #0b292e);
  overflow: hidden;
}
.buy-kicker {
  font-size: 14px;
  color: #92eaca;
  font-weight: 650;
  display: flex;
  align-items: center;
  gap: 9px;
}
.buy-kicker::before {content:''; width:21px; height:2px; background:#95e2bf}
.buy-art {position:absolute; right:2%; top:50%; transform:translateY(-50%); width:27%; z-index:-1}
.lesson .vp-doc .buy-pick h2 {font-size: 1.68em; letter-spacing:-.03em; color:white; padding:0; margin:6px 0 8px; border:0}
.lesson .vp-doc .buy-pick p {color:#dcece9; margin:0 0 18px; line-height:1.7; font-size:1em}
.lesson .vp-doc a.visit-market {
  display:inline-flex; align-items:center; justify-content:center; gap:12px;
  color:#0a3427; background:#9defc9; border-radius:8px; min-height:46px; font-weight:650;
  padding:10px 18px; font-size:16px; line-height:1.45; text-decoration:none;
}
.lesson .vp-doc a.visit-market:hover {background:#c2ffe1}
.visit-market:focus-visible {outline: 3px solid white; outline-offset:4px}
.visit-market::after {display:none !important}
.visit-market svg {width:16px; height:16px; flex-shrink:0}
.buy-pick small {display:block; margin-top:13px; font-size:14px; color:#b6cecd; line-height:1.55}
.lesson .vp-doc .buy-review h2 {margin:29px 0 14px; border:0; padding:0; font-size:1.23em}
.lesson .vp-doc .buy-review p {margin:0 0 12px; line-height:1.76}
.buy-review strong {margin-right:.7em; font-weight:650}
.lesson .vp-doc .buy-more {border-block:1px solid var(--line); margin:23px 0 0; padding:0; border-radius:0; background:transparent}
.buy-more > summary {cursor:pointer; color:var(--pine); padding:15px 0; line-height:1.55; font-size:16px; font-weight:550}
.buy-more[open] > summary {margin-bottom:6px}
@media(max-width:680px) {
  .buy-pick {padding:20px}
  .buy-art {top:5px; right:6px; width:76px; transform:none}
  .lesson .vp-doc .buy-pick h2 {font-size:1.4em; margin:4px 0 14px}
  .lesson .vp-doc .buy-pick p {font-size:16px}
  .lesson .vp-doc a.visit-market {width:100%; padding-inline:9px}
  .buy-review strong {display:block}
}
@media(max-width:365px) { .buy-art {display:none} }
</style>
