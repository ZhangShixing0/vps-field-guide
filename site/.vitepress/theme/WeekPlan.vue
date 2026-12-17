<script setup>
import { computed, onMounted, ref } from 'vue'
import { withBase, useData } from 'vitepress'
const { lang } = useData()
const ready = ref(false)
onMounted(() => (ready.value = true))
const t = (a,b) => lang.value === 'en' ? b : a
const python = ref('py -3')
const days = ref(0)
const zone = ref('local')
const status = ref('')
const windowsBuild = import.meta.env.VITE_WINDOWS_LOCAL === '1'
const cmd = computed(() => python.value + ' week_watch.py ' +
  (days.value ? '--days ' + days.value : '--once') + (zone.value === 'cn' ? ' --beijing' : ''))
async function copy() {
  const value = cmd.value
  try {
    await navigator.clipboard.writeText(value)
    if (cmd.value === value) status.value = value
  } catch {
    if (cmd.value === value) status.value = 'manual'
  }
}
</script>

<template>
  <section class="week-plan" @change="status = ''">
    <div class="week-links">
      <a class="win-week" :href="windowsBuild ? withBase('/field-windows.zip') : 'https://github.com/ZhangShixing0/vps-field-guide/releases/download/v5.0.0/field-windows.zip'" download>{{ t('下载 Windows 版', 'Download for Windows') }} ↓</a>
      <a v-if="!windowsBuild" href="https://github.com/ZhangShixing0/vps-field-guide/tree/main/tools/windows">{{ t('Windows 源码与构建', 'Windows source and build') }} ↗</a>
      <a :href="withBase(t('/assistant.html?stage=week','/en/assistant.html?stage=week'))">{{ t('让 AI 带我测', 'Check with AI') }} →</a>
    </div>
    <ol class="week-start">
      <li>{{ t('解压，打开 FieldProbe.exe，点右上角「首周观察」。','Extract the zip, run FieldProbe.exe and open First week.') }}</li>
      <li>{{ t('填入 VPS 的 IPv4 和已开放的 TCP 端口，点「试一次」。','Enter your VPS IPv4 and open TCP port. Click Test once.') }}</li>
      <li>{{ t('连上后选天数和时区，点「开始观察」。有数据后点「查看报告」。','Once connected, choose a duration and time zone. Click Start monitoring. Choose View report after the first sample.') }}</li>
    </ol>
    <div class="week-hint">{{ t('无需 Python。程序未签名。可最小化，关闭会结束本轮。','No Python needed. The app is unsigned. Minimize to keep running. Closing ends the run.') }}</div>
    <details class="week-preview">
      <summary>{{ t('看看 Windows 版长什么样','Preview the Windows app') }}</summary>
      <img :src="withBase(t('/windows-week.png','/windows-week.en.png'))" loading="lazy" width="858" height="587" :alt="t('首周观察的目标、天数、采样间隔和时区选项','First-week target, duration, sampling interval and time zone')" />
    </details>
    <details class="week-python">
    <summary>{{ t('生成定时监测命令 · macOS、Linux 或 Windows', 'Generate a monitoring command for macOS, Linux or Windows') }}</summary>
    <a :href="withBase('/field-tools.zip')" download>{{ t('下载 Python 工具包', 'Get Python tools') }} ↓</a>
    <div class="week-options">
      <label>{{ t('电脑', 'Computer') }}
        <select :disabled="!ready" v-model="python">
          <option value="py -3">Windows</option>
          <option value="python3">macOS / Linux</option>
          <option value="python">python</option>
        </select>
      </label>
      <label>{{ t('测多久', 'Duration') }}
        <select :disabled="!ready" v-model="days">
          <option :value="0">{{ t('先试一次', 'One check') }}</option>
          <option v-for="n in [1, 3, 7]" :value="n" :key="n">{{ n }} {{ t('天', n === 1 ? 'day' : 'days') }}</option>
        </select>
      </label>
      <label>{{ t('看哪个时区', 'Time zone') }}
        <select :disabled="!ready" v-model="zone">
          <option value="local">{{ t('电脑时间', 'Local time') }}</option>
          <option value="cn">{{ t('北京时间', 'Beijing time') }}</option>
        </select>
      </label>
    </div>
    <div class="week-copy">
      <code><template v-for="(arg,i) in cmd.split(' ')" :key="i">{{ i ? ' ' : '' }}<span>{{ arg }}</span></template></code>
      <button type="button" :disabled="!ready" @click="copy">{{ status === cmd ? t('已复制','Copied') : t('复制命令','Copy command') }}</button>
    </div>
    <div aria-live="polite" class="week-hint">
      {{ status === 'manual' ? t('请手动选中并复制上面的命令。', 'Select and copy the command above manually.') :
        days ? t('每分钟一次，计划 ' + (days * 1440) + ' 轮。保留终端，按 Ctrl+C 提前停止。', (days * 1440) + ' rounds, one per minute. Keep the terminal open. Ctrl+C stops early.') :
        t('在解压目录的终端运行。网页不会连接服务器，也不需要你的地址或密码。', 'Run in the extracted folder. This page never connects to your VPS or asks for its address or password.') }}
    </div>
    </details>
  </section>
</template>

<style scoped>
.week-plan {padding: 20px; border: 1px solid var(--line); border-radius: 14px; background: var(--wash); font-size:16px}
.week-start {margin:16px 0;line-height:1.7}
.week-preview img {max-width:100%;height:auto;border-radius:8px;margin-top:12px}
.week-plan details {border-top:1px solid var(--line);margin-top:14px;padding-top:12px}
.week-plan summary {cursor:pointer;color:var(--pine);font-weight:620}
.week-python[open] summary {margin-bottom:12px}
.lesson .vp-doc .week-links .win-week {display:inline-flex;background:#05634e;color:white;padding:9px 14px;align-items:center;min-height:44px;border-radius:8px;text-decoration:none}
.week-links,.week-copy { display:flex; align-items:center; flex-wrap:wrap; justify-content:space-between;gap:10px }
.week-options { display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin:16px 0 }
.week-options label,.week-hint { color:var(--sub);font-size:14px;line-height:1.6 }
.week-options select {display:block; width:100%; min-width:0; border:1px solid var(--vp-c-border); background:var(--paper);color:var(--ink);border-radius:8px;padding:9px;appearance:auto;min-height:44px;margin-top:5px;font-size:16px}
.week-copy {background:var(--paper);border:1px solid var(--line);border-radius:9px;padding:10px}
.week-copy code {overflow-wrap:anywhere;white-space:pre-wrap;background:none;color:var(--ink);font-size:14px}
.week-copy code span {white-space:nowrap}
.week-copy button {background:#06634f;color:white;font-size:15px;padding:9px 15px;border-radius:7px;min-height:44px}
.week-hint {margin-top:12px}
@media(max-width:540px){
  .week-plan{padding:14px}
  .week-options{grid-template-columns:1fr 1fr}
  .week-options label:first-child{grid-column:1/-1}
  .week-copy button{width:100%}
  .week-options select{padding-inline:5px;font-size:14px}
}
</style>
