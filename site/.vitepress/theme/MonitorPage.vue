<script setup>
import { ref, computed } from 'vue'
import { useData, withBase } from 'vitepress'
import StarLink from './StarLink.vue'
import zhPanel from '../../../docs/figures/guide/panel.gif'
import enPanel from '../../../docs/figures/guide/panel.en.gif'
import zhPhone from '../../../docs/figures/guide/panel-mobile.gif'
import enPhone from '../../../docs/figures/guide/panel-mobile.en.gif'
import zhStill from '../../../docs/figures/guide/panel-static.png'
import enStill from '../../../docs/figures/guide/panel-static.en.png'
import zhFull from '../../../docs/figures/monitor.png'
import enFull from '../../../docs/figures/monitor.en.png'

const { lang } = useData()
const en = computed(() => lang.value === 'en')
const t = (zh, english) => en.value ? english : zh
const demo = computed(() => withBase('/monitor-preview.html') + t('?lang=zh', '?lang=en'))
const windows = import.meta.env.VITE_MONITOR_WINDOWS === '1'
const requested = ref(false)
</script>

<template>
  <main class="monitor-page">
    <section class="showcase">
      <div class="frame hero">
        <div>
          <div class="wordmark">
            <svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28">
              <path fill="currentColor" d="M1 9 16 1l15 8-15 8zM1 16l4-2 11 6 11-6 4 2-15 8zM1 23l4-2 11 6 11-6 4 2-15 8z"/>
            </svg>Field Monitor
          </div>
          <div class="message">
            <slot name="heading" />
          </div>
          <p class="lead">{{ t('测电脑到 VPS 的连接只需 IP 和一个已开放的端口，无需服务器密码。', 'For the first check, enter your VPS IP and an open port in the app. No server password required.') }}</p>
          <div class="actions">
            <a class="solid" href="#start">{{ t('接入我的 VPS', 'Connect my VPS') }} ↓</a>
            <a class="outline demo" :href="demo" target="_blank" rel="noopener noreferrer">{{ t('打开示例面板', 'Try the demo') }} ↗</a>
          </div>
        </div>
        <figure>
          <a :href="demo" target="_blank" rel="noopener noreferrer">
            <picture>
              <source media="(max-width: 560px) and (prefers-reduced-motion: reduce)" :srcset="t(zhStill, enStill)">
              <source media="(prefers-reduced-motion: reduce)" :srcset="t(zhFull, enFull)">
              <source media="(max-width: 560px)" :srcset="t(zhPhone, enPhone)">
              <img :src="t(zhPanel, enPanel)" :alt="t('查看 Field Monitor 示例面板，比较本机连接和主备出口', 'Open the Field Monitor demo to compare local connections and exit IPs')" fetchpriority="high">
            </picture>
          </a>
          <figcaption>{{ t('示例数据 · 本页不会连接你的 VPS', 'Sample data · This page never contacts your VPS') }}</figcaption>
        </figure>
      </div>
    </section>
    <section class="frame install" id="start">
      <div>
        <h2>{{ t('在电脑上开始监测', 'Start on your computer') }}</h2>
        <p>{{ t('任选一个版本，下载后解压。手机可以看示例，实际监测需要电脑保持运行。', 'Download and extract one version. You can explore the demo on a phone. Live checks need a computer that stays awake.') }}</p>
        <div class="actions">
          <a v-if="windows" class="solid" :href="withBase('/field-monitor-windows.zip')" download @click="requested = true">{{ t('下载 Windows 版', 'Windows app') }} ↓</a>
          <a class="outline" :href="withBase('/field-monitor.zip')" download @click="requested = true">{{ t('Python 源码版', 'Python source') }} ↓</a>
        </div>
        <StarLink v-if="requested" context="monitor" />
        <p class="caution" v-if="windows">{{ t('Windows 版未签名。遇到安全拦截请勿绕过，可改用源码版。', 'The Windows app is unsigned. If blocked, use the source version. Keep security checks on.') }}</p>
      </div>
      <ol>
        <li>
          <h3>{{ t('启动本机面板', 'Open the local dashboard') }}</h3>
          <p v-if="windows">{{ t('Windows 版双击 ', 'On Windows, double-click ') }}<code>FieldMonitor.exe</code>{{ t('。', '.') }}</p>
          <details :open="!windows">
            <summary>{{ t('用 Python 3.9 或更高版本启动', 'Run with Python 3.9 or later') }}</summary>
            <p>{{ t('在解压目录打开终端，运行', 'In the extracted folder, open a terminal and run') }} <code>python field_monitor.py</code>{{ t('。macOS 或 Linux 可将 python 换成 python3。', '. On macOS or Linux, use python3 if needed.') }}</p>
          </details>
        </li>
        <li>
          <h3>{{ t('选择「连接我的 VPS」', 'Select “Connect my VPS”') }}</h3>
          <p>{{ t('只填你有权测试的 IPv4 和已开放端口。把示例 ', 'Use an authorized IPv4 address and an open port. Replace ') }}<code>192.0.2.1@443</code>{{ t(' 换成自己的地址和端口，确认授权后开始监测。', ' with your own values, confirm permission and start monitoring.') }}</p>
        </li>
        <li>
          <h3>{{ t('等第一轮结果', 'Read the first check') }}</h3>
          <p>{{ t('查看「我的电脑 → VPS」。保留启动窗口，电脑休眠时会暂停测线和提醒。启动链接含临时凭证，请勿分享。', 'Look for the PC to VPS chart. Leave the launcher open. Checks and alerts pause during sleep. Keep the launch link private as it contains a temporary credential.') }}</p>
        </li>
      </ol>
    </section>
    <section class="frame learn">
      <h2>{{ t('晚上变慢了，先看哪里？', 'Where does the evening slowdown start?') }}</h2>
      <div class="notes">
        <div>
          <h3>{{ t('电脑到 VPS', 'Computer to VPS') }}</h3>
          <p>{{ t('对比下午和晚高峰的连接时间。40 次里 2 次没连上，表示建连失败率为 5%，不能据此推算丢包率。', 'Compare afternoons and evenings. Two failed connections out of 40 give a 5% connection failure rate. This alone cannot tell you packet loss.') }}</p>
        </div>
        <div>
          <h3>{{ t('VPS 到三网', 'VPS to carrier networks') }}</h3>
          <p>{{ t('选配 SSH 后可看服务器负载，再添加获准使用的联通、电信和移动测点。这里的延迟从服务器测起。', 'Optionally configure SSH for server load and add authorized targets on China Unicom, Telecom and Mobile. These checks start at the VPS.') }}</p>
        </div>
        <div>
          <h3>{{ t('主备出口与提醒', 'Exit checks and alerts') }}</h3>
          <p>{{ t('为两个节点分别指定本地代理端口。开启后，ipify 和 Cloudflare 会看到出口 IP。面板可提醒异常，Windows 还可开启系统通知。', 'Assign a local proxy port to each node. The optional checks expose the exit IP to ipify and Cloudflare. Get alerts in the panel or enable Windows notifications.') }}</p>
        </div>
      </div>
      <a class="setup-link" :href="withBase(t('/komari.html','/en/komari.html'))">{{ t('跟着图文教程或 AI 设置监控和提醒', 'Set up monitoring and alerts with the guide or AI') }} →</a>
      <p class="credit">{{ t('界面设计参考了 ', 'Design inspired by ') }}<a href="https://github.com/komari-monitor/komari" target="_blank" rel="noopener noreferrer">Komari</a>{{ t('。本机面板可独立运行。', '. Field Monitor runs independently on your computer.') }}</p>
    </section>
  </main>
</template>

<style scoped>
.monitor-page { --mint:#69edca; --line:#284251; --ink:#f0f7ff; background:#0a121e; color:var(--ink); font-size:16px; line-height:1.75; overflow-wrap:anywhere }
.frame { width:min(1200px, 89%); margin:auto }
.showcase { background:radial-gradient(ellipse at 8% 0%, #10373b, transparent 61%), radial-gradient(ellipse at 97% 10%, #142f4c, transparent 55%), #0b1622; border-bottom:1px solid var(--line) }
.hero,.install { display:grid; grid-template-columns: 40fr 56fr; gap:6%; align-items:center; padding:clamp(40px,5vw,80px) 0 }
.wordmark { color:var(--mint); display:flex; align-items:center; gap:10px; font-size:20px; font-weight:670; letter-spacing:-.03em; margin-bottom:24px }
.message :deep(h1) { line-height:1.14; font-size:clamp(34px,3.95vw,56px); letter-spacing:-.038em; font-weight:730; color:var(--ink); margin:0 0 20px; text-wrap:balance }
.message :deep(.header-anchor) { display:none }
.monitor-page p,.message :deep(p) { color:#bdd0df; margin:10px 0 0 }
.message :deep(p) { font-size:18px; line-height:1.72; color:#e4f3ff }
.monitor-page p.lead { margin-top:16px }
.actions { display:flex; flex-wrap:wrap; gap:12px; margin-top:26px }
.actions a { display:flex; align-items:center; justify-content:center; padding:12px 19px; border-radius:9px; font-size:16px; font-weight:650; line-height:1.5 }
.solid { color:#062822; background:var(--mint) }
.outline { color:#f1fffa; background:#142536; box-shadow:inset 0 0 0 1px #426171 }
.actions a:hover { background:white; color:#0b2230 }
.monitor-page :is(a,summary):focus-visible { outline:3px solid #ffcb85; outline-offset:4px }
figure { margin:0; min-width:0 }
figure a,figure img { width:100%; display:block; border-radius:14px }
figure img { border:1px solid #33505e; box-shadow:0 18px 60px #040a1280 }
figcaption { color:#abc4d4; font-size:14px; text-align:center; margin-top:14px }
.install { align-items:start; scroll-margin-top:60px }
h2 { font-size:clamp(25px,2.25vw,33px); letter-spacing:-.025em; line-height:1.32; font-weight:670; margin-bottom:16px; text-wrap:balance }
h3 { font-size:19px; font-weight:630; line-height:1.45 }
.monitor-page p.caution,.monitor-page p.credit { font-size:14px; color:#a4bbce; margin-top:20px }
ol { list-style:none; padding:0; margin:0; counter-reset:step }
li { position:relative; padding-left:54px; counter-increment:step }
li + li { margin-top:26px }
li::before { content:counter(step,decimal-leading-zero); font:600 16px/1.6 var(--vp-font-family-mono); position:absolute; top:0; left:0; color:var(--mint); border-top:2px solid; width:34px }
code { color:#fff; font-size:.94em; overflow-wrap:anywhere }
summary,.setup-link,.credit a { color:var(--mint); text-underline-offset:4px; text-decoration:underline; cursor:pointer }
summary,.setup-link { display:list-item; padding:10px 0; min-height:44px }
.setup-link { display:inline-block; margin-top:22px; font-weight:620 }
.learn { border-top:1px solid var(--line); padding:56px 0 }
.notes { display:grid; grid-template-columns:repeat(3,1fr); gap:4%; margin-top:32px }
.notes h3 { color:#9ddaff }
@media(max-width:950px) {
  .hero,.install,.notes { grid-template-columns:100%; gap:30px }
  .frame { max-width:690px }
  .hero { padding:38px 0 30px }
  .wordmark { margin-bottom:16px }
  .actions { margin-top:20px }
  .actions a { flex:auto; padding:12px; font-size:15px }
  .message :deep(p) { font-size:17px }
  .learn { padding:36px 0 }
  .notes { gap:22px; margin-top:24px }
}
@media(max-width:560px) {
  .message :deep(h1) { font-size:clamp(26px,7.5vw,36px) }
  .actions { gap:9px }
  .actions a { padding:12px 7px }
  li { padding-left:38px }
  li::before { width:25px }
}
</style>
