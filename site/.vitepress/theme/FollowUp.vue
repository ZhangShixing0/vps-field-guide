<script setup>
import StarLink from './StarLink.vue'
import { useData, withBase } from 'vitepress'
import { computed, onMounted, reactive, ref } from 'vue'
import { assessExit, monitorPlan } from '../../follow-up.mjs'
const props = defineProps({mode: String})
const {lang}=useData()
const ready = ref(false)
onMounted(() => (ready.value = true))
const en=computed(()=>lang.value==='en')
const t=(zh,english)=>en.value?english:zh
const ip=reactive({same:'unknown',first:'unknown',second:'unknown'})
const goal=ref('home')
const panel = computed(() => monitorPlan('panel', en.value))
const requested = ref(false)
const windowsMonitor = import.meta.env.VITE_MONITOR_WINDOWS === '1'
const prompt=computed(()=>monitorPlan(goal.value,en.value))
const advice=computed(()=>({
  home: t('先在家里的电脑测一个晚上，卡顿时用手机对照。关掉电脑后，服务器无法替你测出家里的体验。','Try one evening on your home computer. Compare on a phone during a stall. The server cannot measure your home connection while your PC is off.'),
  host: t('可以把 Komari 和采集程序装在同一台 VPS 上。电脑关机后仍能记录内存和流量。整台 VPS 掉线时，面板也可能发不出提醒。','A panel and agent on the same VPS can track memory and traffic while your PC is off. If the whole VPS fails, alerts may stop too.'),
  fleet: t('把面板或离线检查放在另一台独立运行的设备上。先接入一台，确认能收到故障和恢复两条消息，再添加其他机器。','Use an independent device for the panel or outage check. Start with one host. Verify failure and recovery messages before adding more.'),
}[goal.value]))
const copied=ref('')
const manual=ref(false)
async function copy(source = 'plan'){
  const value=source === 'panel' ? panel.value : prompt.value
  try {
    await navigator.clipboard.writeText(value)
    if (value===prompt.value || value===panel.value) { copied.value=value; manual.value=false }
  } catch {
    if (value===prompt.value || value===panel.value) { copied.value=''; manual.value=true }
  }
}
</script>
<template>
  <details v-if="props.mode === 'ip-check'" class="ip-tool">
    <summary>{{ t('两家数据库的结果不同，要找商家核实吗？','Two different IP labels. Should I contact the provider?') }}</summary>
    <section class="follow up-ip">
    <p>{{ t('只比较两处的用途标签。无需输入 IP 地址。','Compare the two usage labels. Keep your IP address private.') }}</p>
    <label>
      {{ t('两次核对的是同一个 IP 吗？','Did you check the exact same IP?') }}
      <select :disabled="!ready" v-model="ip.same" data-exit>
        <option value="unknown">{{ t('还没核对','Not checked yet') }}</option>
        <option value="yes">{{ t('地址完全一致','Same address') }}</option>
        <option value="no">{{ t('地址不同','Different addresses') }}</option>
      </select>
    </label>
    <div v-if="ip.same==='yes'" class="two-labels">
      <label v-for="k in ['first','second']" :key="k">
        {{ k==='first'? t('数据库 A 的用途标签','Database A usage label') : t('数据库 B 的用途标签','Database B usage label') }}
        <select :disabled="!ready" v-model="ip[k]" :data-source="k">
          <option value="unknown">{{ t('没有可用字段','No usable field') }}</option>
          <option value="isp">{{ t('运营商 / ISP','ISP') }}</option>
          <option value="hosting">{{ t('机房 / Hosting','Hosting') }}</option>
          <option value="residential">{{ t('住宅 / Residential','Residential') }}</option>
          <option value="other">{{ t('其他','Other') }}</option>
        </select>
      </label>
    </div>
    <div class="advice" role="status">{{ assessExit(ip,en) }}</div>
    <small>{{ t('只在当前页面比较你选的标签，不保存，也不向数据库提交地址。','Compares your choices on this page. No storage or IP submission.') }}</small>
    <a :href="withBase('/field-tools.zip')" download>{{ t('下载注册与路由核对工具 · Python','Get the registry and routing tool · Python') }} ↓</a>
    </section>
  </details>
  <template v-else>
  <section class="follow monitor-kit">
    <strong><a :href="withBase(en ? '/en/monitor.html' : '/monitor.html')">Field Monitor ↗</a></strong>
    <div>{{ t('在本机看服务器资源、三网延迟和主备出口。先打开示例，无需填地址。','See VPS resources, carrier latency and node exits on your computer. Try the example without entering any addresses.') }}</div>
    <div class="monitor-links">
      <a :href="withBase('/monitor-preview.html') + (en ? '?lang=en' : '?lang=zh')" target="_blank" rel="noopener noreferrer">{{ t('打开示例面板', 'Open demo') }} ↗</a>
      <a v-if="windowsMonitor" :href="withBase('/field-monitor-windows.zip')" download @click="requested=true">{{ t('下载 Windows 版', 'Windows app') }} ↓</a>
      <a :href="withBase('/field-monitor.zip')" download @click="requested=true">{{ t('Python 源码版', 'Python version') }} ↓</a>
    </div>
    <StarLink v-if="requested" context="monitor" />
    <details>
      <summary>{{ t('让 AI 一步步带我搭建', 'Walk me through setup with AI') }}</summary>
      <div class="instruction">{{ panel }}</div>
      <button type="button" :disabled="!ready" @click="copy('panel')">{{ copied===panel?t('已复制','Copied'):t('复制搭建指令','Copy setup prompt') }}</button>
      <small v-if="manual">{{ t('请选中上面的全文手动复制。','Select the text above and copy it manually.') }}</small>
    </details>
  </section>
  <details class="monitor-tool">
  <summary>{{ t('按监测目标选择工具，生成 AI 指令', 'Choose a monitoring tool and get an AI prompt') }}</summary>
  <section class="follow up-monitor">
    <label>{{ t('你想知道什么？','What do you want to check?') }}
      <select :disabled="!ready" v-model="goal" data-monitor @change="copied='';manual=false">
        <option value="home">{{ t('家里晚上会不会卡','Evening stalls at home') }}</option>
        <option value="host">{{ t('电脑关机后服务器忙不忙','Server load while my PC is off') }}</option>
        <option value="fleet">{{ t('多台机器或整机离线提醒','Fleet or outage alerts') }}</option>
      </select>
    </label>
    <div class="advice" aria-live="polite">{{ advice }}</div>
    <a v-if="goal==='home'" :href="withBase(t('/week.html','/en/week.html'))">{{ t('开始首周观察','Start first-week checks') }} →</a>
    <details>
      <summary>{{ t('查看给 AI 的完整指令','Preview the AI prompt') }}</summary>
      <div class="instruction">{{ prompt }}</div>
      <button type="button" :disabled="!ready" @click="copy()">{{ copied===prompt?t('已复制','Copied'):t('复制指令','Copy prompt') }}</button>
      <small v-if="manual">{{ t('请选中上面的全文手动复制。','Select the text above and copy manually.') }}</small>
    </details>
  </section>
  </details>
  </template>
</template>
<style scoped>
.monitor-kit.follow{background:linear-gradient(120deg,#102c30,#101b2c);color:#d9e6f4;margin:0 0 18px;border-color:#32455a}
.monitor-kit strong a{color:inherit;text-underline-offset:4px}
.monitor-kit strong{color:#65e4bd;font-size:20px}
.monitor-kit.follow small,.monitor-kit.follow summary{color:#bce6dc}
.monitor-kit.follow summary:hover{color:#fff}
.monitor-kit.follow button{background:#60dfbc;color:#0b2927}
.monitor-links{display:flex;gap:10px;flex-wrap:wrap}
.monitor-links a{padding:8px 12px;color:#c2f6e7;border:1px solid #3c5962;border-radius:8px;text-decoration:none;font-size:14px}
.monitor-links a:first-child{background:#60dfbc;color:#082926;font-weight:650}
.monitor-links a:hover{box-shadow:0 0 0 1px #79f1d1}

.follow {padding:clamp(14px,3vw,22px);border:1px solid var(--line);background:var(--wash);border-radius:14px;display:grid;gap:14px;font-size:16px;line-height:1.65;grid-template-columns:minmax(0,1fr)}
.follow label {display:grid;gap:6px;font-weight:600;color:var(--ink);grid-template-columns:minmax(0,1fr)}
.follow select {width:100%;padding:9px;background:var(--paper);appearance:auto;font:inherit;font-weight:400;min-width:0;min-height:44px;border-radius:8px;border:1px solid var(--vp-c-border)}
.two-labels {display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr))}
.advice {padding:12px 15px;background:var(--mist);border-left:3px solid var(--pine);color:var(--ink)}
.follow small {color:var(--sub);font-size:14px}
.follow summary {cursor:pointer;color:var(--pine);font-weight:650}
.instruction {white-space:pre-wrap;overflow-wrap:anywhere;margin:12px 0;font-size:15px}
.follow button {min-height:44px;padding:8px 14px;font-size:15px;background:#075844;color:#fff;border-radius:8px}
@media (max-width:420px){.follow select{font-size:14px}}
</style>
