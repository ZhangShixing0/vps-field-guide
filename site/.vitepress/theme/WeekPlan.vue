<script setup>
import { computed, ref } from 'vue'
import { withBase, useData } from 'vitepress'
const { lang } = useData()
const t = (a,b) => lang.value === 'en' ? b : a
const python = ref('py -3')
const days = ref(0)
const zone = ref('local')
const status = ref('')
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
      <a :href="withBase('/field-tools.zip')" download>{{ t('下载 Python 工具包', 'Get Python tools') }} ↓</a>
      <a :href="withBase(t('/assistant.html?stage=week','/en/assistant.html?stage=week'))">{{ t('让 AI 带我测', 'Check with AI') }} →</a>
    </div>
    <div class="week-options">
      <label>{{ t('电脑', 'Computer') }}
        <select v-model="python">
          <option value="py -3">Windows</option>
          <option value="python3">macOS / Linux</option>
          <option value="python">python</option>
        </select>
      </label>
      <label>{{ t('测多久', 'Duration') }}
        <select v-model="days">
          <option :value="0">{{ t('先试一次', 'One check') }}</option>
          <option v-for="n in [1, 3, 7]" :value="n" :key="n">{{ n }} {{ t('天', n === 1 ? 'day' : 'days') }}</option>
        </select>
      </label>
      <label>{{ t('看哪个时区', 'Time zone') }}
        <select v-model="zone">
          <option value="local">{{ t('电脑时间', 'Local time') }}</option>
          <option value="cn">{{ t('北京时间', 'Beijing time') }}</option>
        </select>
      </label>
    </div>
    <div class="week-copy">
      <code><template v-for="(arg,i) in cmd.split(' ')" :key="i">{{ i ? ' ' : '' }}<span>{{ arg }}</span></template></code>
      <button type="button" @click="copy">{{ status === cmd ? t('已复制','Copied') : t('复制命令','Copy command') }}</button>
    </div>
    <div aria-live="polite" class="week-hint">
      {{ status === 'manual' ? t('请手动选中并复制上面的命令。', 'Select and copy the command above manually.') :
        days ? t('每分钟一次，计划 ' + (days * 1440) + ' 轮。保留终端，按 Ctrl+C 提前停止。', (days * 1440) + ' rounds, one per minute. Keep the terminal open. Ctrl+C stops early.') :
        t('在解压目录的终端运行。网页不会连接服务器，也不需要你的地址或密码。', 'Run in the extracted folder. This page never connects to your VPS or asks for its address or password.') }}
    </div>
  </section>
</template>

<style scoped>
.week-plan {padding: 20px; border: 1px solid var(--line); border-radius: 14px; background: var(--wash); font-size:16px}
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
