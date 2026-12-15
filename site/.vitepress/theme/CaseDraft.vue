<script setup>
import { computed, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { caseDraft, contexts, outcomes, issueForm } from '../../support.mjs'
const props = defineProps(['summary', 'issue', 'result'])
const { lang } = useData(),
  en = computed(() => lang.value === 'en'),
  t = (zh, eng) => (en.value ? eng : zh)
const device = ref(0),
  outcome = ref(0),
  note = ref(''),
  area = ref(null)
const draft = computed(() =>
  caseDraft(
    {
      summary: props.summary,
      id: props.issue,
      key: props.result,
      device: device.value,
      outcome: outcome.value,
    },
    en.value,
  ),
)
watch(draft, () => (note.value = ''))
async function copy() {
  const value = draft.value
  try {
    await navigator.clipboard.writeText(value)
    if (value === draft.value)
      note.value = t(
        '已复制。到 GitHub 粘贴，再补充实际操作。',
        'Copied. Paste into GitHub and add the steps you took.',
      )
  } catch {
    if (value !== draft.value) return
    area.value?.focus()
    area.value?.select()
    note.value = t('请手动复制选中的文字。', 'Copy the selected text manually.')
  }
}
</script>
<template>
  <details class="case-draft">
    <summary>{{ t('分享我的排查经过', 'Share my findings') }}</summary>
    <p>
      {{
        t(
          '先在本机生成草稿。只包含你选的情况或分时统计，不带地址、账号和日志。GitHub 公开发帖会显示你的用户名。',
          'Prepare a draft locally with only the selected observations or test totals. No addresses, accounts or logs are included. Public GitHub posts show your username.',
        )
      }}
    </p>
    <div class="draft-fields">
      <label
        >{{ t('使用环境', 'Device and network')
        }}<select v-model.number="device">
          <option v-for="(c, i) in contexts" :key="i" :value="i">{{ c[+en] }}</option>
        </select></label
      >
      <label
        >{{ t('复测结果', 'Retest')
        }}<select v-model.number="outcome">
          <option v-for="(c, i) in outcomes" :key="i" :value="i">{{ c[+en] }}</option>
        </select></label
      >
    </div>
    <textarea
      ref="area"
      :aria-label="t('公开草稿', 'Public draft')"
      readonly
      rows="7"
      :value="draft"
    ></textarea>
    <div class="draft-fields">
      <button type="button" @click="copy">{{ t('复制草稿', 'Copy draft') }}</button>
      <a :href="issueForm" target="_blank" rel="noopener noreferrer"
        >{{ t('打开 GitHub 投稿表', 'Open the GitHub form') }} ↗</a
      >
    </div>
    <span aria-live="polite">{{ note }}</span>
  </details>
</template>
