<script setup>
import { ref, computed } from 'vue'
import { withBase, useData } from 'vitepress'
const localBuild = import.meta.env.VITE_WINDOWS_LOCAL === '1'
const windowsZip =
  localBuild
    ? withBase('/field-windows.zip')
    : 'https://github.com/ZhangShixing0/vps-field-guide/releases/download/v5.0.0/field-windows.zip'
const props = defineProps(['kind', 'copy', 'url']),
  { lang } = useData(),
  t = (a, b) => (lang.value === 'en' ? b : a)
const terminal = ref(null)
const py = ref('python3'),
  times = ref('11:00,16:00,20:30'),
  days = ref(2),
  port = ref(''),
  count = ref(30)
const cmd = computed(() =>
  Number.isInteger(count.value) &&
  count.value >= 1 &&
  count.value <= 120 &&
  (!port.value ||
    props.kind === 'buy' ||
    (/^\d+$/.test(port.value) && +port.value > 0 && +port.value <= 65535))
    ? py.value +
      ' field_probe.py --scope ' +
      props.kind +
      ' --count ' +
      count.value +
      (port.value && props.kind === 'host' ? ' --verify-exit ' + port.value : '')
    : '',
)
const later = computed(() =>
  cmd.value &&
  /^(?:[01]\d|2[0-3]):[0-5]\d(?:,(?:[01]\d|2[0-3]):[0-5]\d)*$/.test(times.value) &&
  Number.isInteger(days.value) &&
  days.value >= 1 &&
  days.value <= 7
    ? cmd.value + ' --at ' + times.value + ' --days ' + days.value
    : '',
)
</script>
<template>
  <h2 id="schedule">
    {{ t('先测一次，再设定晚上的测试时间', 'Test once, then schedule an evening check') }}
  </h2>
  <p>
    {{
      t(
        '在自己电脑上输入「地址@端口」。例如商家明确给了 test.example.org 和 443，就写 test.example.org@443。请替换成获准测试的目标，不填账号和密码。',
        'On your computer, join the approved address and open port with @. Replace test.example.org@443 with your own target. Never enter passwords.',
      )
    }}
  </p>
  <p class="probe-choice"><a href="#other-system" @click="terminal.open = true">{{ t('Mac 或 Linux？看终端操作', 'Mac or Linux? Use Terminal') }} ↓</a></p>
  <a :href="windowsZip" download>{{ t('下载 Windows 测线工具', 'Download Windows helper') }} ↓</a>
  <p>
    {{
      t(
        '解压，打开 FieldProbe.exe。无需 Python。程序未签名，如被拦截请使用下方脚本或审查源码自行编译。',
        'Extract and open FieldProbe.exe. No Python required. Unsigned. If blocked, use the script below or review and build the source.',
      )
    }}
  </p>
  <ol>
    <li>
      {{
        kind === 'buy'
          ? t(
              '选「买前对比」，按套餐顺序每行填一个地址。',
              'Choose Compare offers. Enter one address per line in offer order.',
            )
          : t('选「已购 VPS」，只填新机器的地址。', 'Choose My VPS and enter only your own server.')
      }}
    </li>
    <li>
      {{
        t(
          '先点「现在测」，再点「查看报告」。能连通再选「定时测」。例如连续两天在 11:00、16:00 和 20:30 各测一轮，按电脑时间安排。',
          'Choose Now, then View report. Once that works, use Schedule. Try 11:00, 16:00 and 20:30 on two days, in your computer’s time zone.',
        )
      }}
    </li>
    <li>
      {{
        t(
          '保持电脑唤醒、联网、窗口打开。中断后 Windows 可用自己的 private-session.json 续测，它含地址，切勿分享。漏测请另约。',
          'Keep the computer awake, connected and the window open. On Windows resume from your own private-session.json. It contains addresses. Keep it private and reschedule missed slots.',
        )
      }}
    </li>
    <li>
      <a href="#import">{{
        t(
          '在结果目录找到最新 measurements.json，点这里导入',
          'Import the latest measurements.json from the results folder',
        )
      }}</a>
    </li>
  </ol>
  <details>
    <summary>{{ t('查看 Windows 操作界面', 'Preview Windows controls') }}</summary>
    <img :src="withBase(t('/windows-guide.png','/windows-guide.en.png'))" width="858" height="587" :alt="t('线路实测，可选择买前对比或已购 VPS，立即测试或定时测线','FieldProbe with Compare offers, My VPS, Now and Schedule options')" />
  </details>
  <details ref="terminal" id="other-system">
    <summary>{{ t('生成测线命令 · macOS、Linux 或 Windows', 'Generate a test command for macOS, Linux or Windows') }}</summary>
    <a :href="withBase('/field-tools.zip')" download
      >{{ t('下载 Python 工具', 'Download Python tools') }} ↓</a
    >
    <p>
      {{
        t(
          '下面的选项会更新测线命令。时间和次数可以用默认值。解压，在该目录打开终端。选择能显示 Python 3 版本的命令。按提示输入地址，多个用空格分开。保持终端打开，中断后重新排期。',
          'Options update the command below. The default schedule is ready to use. Extract and open a terminal there. Pick a command that prints Python 3. Enter space-separated targets when prompted. Leave the terminal open. Reschedule after interruptions.',
        )
      }}
    </p>
    <select aria-label="Python" v-model="py">
      <option>python3</option>
      <option>python</option>
      <option>py -3</option>
    </select>
    <code>{{ py }} --version</code>
    <label>{{ t('每轮次数', 'Samples') }} <input type="number" v-model.number="count" /></label>
    <label v-if="kind === 'host'"
      >{{
        t(
          '可选 HTTPS 出口检查，本地 HTTP 代理端口（会联系外部检测站）',
          'Optional HTTPS check via local HTTP proxy port (contacts external sites)',
        )
      }}
      <input v-model="port"
    /></label>
    <label>{{ t('本地时间', 'Local times') }} <input v-model.trim="times" /></label
    ><label>{{ t('天数 1–7', 'Days 1–7') }} <input type="number" v-model.number="days" /></label>
    <pre>{{ cmd }}</pre>
    <button :disabled="!cmd" @click="copy(cmd)">
      {{ t('复制立即测', 'Copy immediate command') }}
    </button>
    <pre>{{ later || t('请检查时间和数字', 'Check times and numbers') }}</pre>
    <button :disabled="!later" @click="copy(later)">{{ t('复制定时测', 'Copy schedule') }}</button>
  </details>
</template>
