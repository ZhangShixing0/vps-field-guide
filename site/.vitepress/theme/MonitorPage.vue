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
  <div class="monitor-page">
    <div class="actions">
      <a class="solid" href="#start">{{ t('下载和使用方法', 'Download and setup') }} ↓</a>
      <a class="outline demo" :href="demo" target="_blank" rel="noopener noreferrer">{{ t('打开示例面板', 'Try the demo') }} ↗</a>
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
    <section id="start">
      <h2 id="install">{{ t('在电脑上开始监测', 'Start on your computer') }}</h2>
      <p>{{ t('在电脑上下载并解压。手机可以看示例，实际监测时电脑需要保持运行。', 'Download and extract the app on your computer. You can explore the demo on a phone. Live checks need a computer that stays awake.') }}</p>
      <div class="actions">
        <a v-if="windows" class="solid" :href="withBase('/field-monitor-windows.zip')" download @click="requested = true">{{ t('下载 Windows 版', 'Windows app') }} ↓</a>
        <a class="outline" :href="withBase('/field-monitor.zip')" download @click="requested = true">{{ t('Python 源码版', 'Python source') }} ↓</a>
      </div>
      <StarLink v-if="requested" context="monitor" />
      <p class="caution" v-if="windows">{{ t('Windows 版未签名。遇到安全拦截请勿绕过，可改用源码版。', 'The Windows app is unsigned. If blocked, use the source version. Keep security checks on.') }}</p>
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
          <p>{{ t('先看「我的电脑 → VPS」有没有第一条记录。其他卡片还空着也正常。启动窗口可以最小化，电脑休眠会暂停采集。启动链接含临时凭证，请勿分享。', 'Check for one PC-to-VPS result. Other cards can stay blank. Minimize the launcher and keep your PC awake. The launch link contains a temporary credential. Keep it private.') }}</p>
        </li>
      </ol>
    </section>
    <section>
      <h2 id="evening">{{ t('晚上变慢了，先看哪里？', 'Where does the evening slowdown start?') }}</h2>
      <div class="notes">
        <div>
          <h3>{{ t('电脑到 VPS', 'Computer to VPS') }}</h3>
          <p>{{ t('对比下午和晚高峰的连接时间。40 次里 2 次没连上，表示建连失败率为 5%，不能据此推算丢包率。', 'Compare afternoons and evenings. Two failed connections out of 40 give a 5% connection failure rate. This alone cannot tell you packet loss.') }}</p>
        </div>
        <div>
          <h3>{{ t('VPS 到三网', 'VPS to carrier networks') }}</h3>
          <p>{{ t('选配 SSH 后再填获准使用的三网测点。起点是 VPS。海外机器测官网只要 1 毫秒？先核对测到的是不是附近的缓存服务器。', 'After SSH setup, add approved carrier targets. Tests start at the VPS. A 1 ms reply from an overseas site might come from a nearby cache. Check the actual destination.') }}</p>
        </div>
        <div>
          <h3>{{ t('主备出口与提醒', 'Exit checks and alerts') }}</h3>
          <p>{{ t('为两个节点分别指定本地代理端口。开启后，ipify 和 Cloudflare 会看到出口 IP。面板可提醒异常，Windows 还可开启系统通知。', 'Assign a local proxy port to each node. The optional checks expose the exit IP to ipify and Cloudflare. Get alerts in the panel or enable Windows notifications.') }}</p>
        </div>
      </div>
      <a class="setup-link" :href="withBase(t('/komari.html','/en/komari.html'))">{{ t('跟着图文教程或 AI 设置监控和提醒', 'Set up monitoring and alerts with the guide or AI') }} →</a>
      <h2 id="when-to-stop">{{ t('看到空白或红块怎么办？','What if a sample is missing or red?') }}</h2>
      <p>{{ t('先对时间。合上电脑后空了两小时，这段没有记录。电脑醒着时连续失败，先用原来的设备打开常用网页，再试一次同一端口。网页能打开，就先检查测点和端口是否选对。', 'Match the gap to the clock. Two hours with the lid closed may mean no samples. For repeated failures while awake, load a familiar page and retry the same port. If the page also fails, check the connection you use every day.') }}</p>
      <p>{{ t('想结束这次测试，回到启动窗口，输入 Q 退出。分享记录前，遮住服务器地址、出口和启动链接。','Enter Q in the launcher to end the run. Remove server and exit addresses and launch links before sharing results.') }}</p>
      <p class="credit">{{ t('界面设计参考了 ', 'Design inspired by ') }}<a href="https://github.com/komari-monitor/komari" target="_blank" rel="noopener noreferrer">Komari</a>{{ t('。本机面板可独立运行。', '. Field Monitor runs independently on your computer.') }}</p>
    </section>
  </div>
</template>

<style scoped>
.monitor-page .actions { display:flex; flex-wrap:wrap; align-items:center; gap:10px 18px; margin:18px 0 }
.monitor-page .actions a { display:inline-flex; align-items:center; min-height:44px; font-size:16px; font-weight:600 }
.monitor-page .actions .solid { border-radius:8px; padding:8px 16px; background:var(--pine); color:var(--paper); text-decoration:none }
.monitor-page .actions .solid:hover { opacity:.88 }
.monitor-page figure { margin:20px 0 28px }
.monitor-page figure img { display:block; width:100%; border-radius:12px }
.monitor-page :is(figcaption,p.caution,p.credit) { margin-top:10px; font-size:14px; color:var(--sub); line-height:1.7 }
.monitor-page figcaption { text-align:center }
.monitor-page h2 { font-size:clamp(22px,1.76vw,28px); line-height:1.45; margin:32px 0 14px; letter-spacing:-.02em }
.monitor-page h3 { margin:18px 0 6px; line-height:1.55; font-size:18px }
.monitor-page h3 + p { margin-top:4px }
.monitor-page summary { color:var(--pine); cursor:pointer; min-height:44px; line-height:1.6; padding-block:8px }
</style>
