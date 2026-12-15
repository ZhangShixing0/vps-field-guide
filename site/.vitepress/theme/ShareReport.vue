<script setup>
import { computed, ref, watchEffect } from 'vue'
import CaseDraft from './CaseDraft.vue'
import { drawSummary, shareSummary } from '../../share.mjs'
const props = defineProps({ p: Object, en: Boolean })
const t = (a, b) => (props.en ? b : a)
const data = computed(() => shareSummary(props.p, props.en))
const canvas = ref(null)
const error = ref(false)
const ready = ref(false)
watchEffect(
  () => {
    ready.value = false
    error.value = false
    if (!data.value || !canvas.value) return
    try {
      drawSummary(canvas.value, data.value, props.en)
      ready.value = true
    } catch {
      error.value = true
    }
  },
  { flush: 'post' },
)
function download() {
  const snapshot = data.value
  error.value = false
  try {
    canvas.value.toBlob((blob) => {
      if (data.value !== snapshot) return
      if (!blob) {
        error.value = true
        return
      }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'vps-field-guide-' + t('zh', 'en') + '.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    }, 'image/png')
  } catch {
    error.value = true
  }
}
</script>

<template>
  <section v-if="data" id="share" class="share-report">
    <div class="share-line">
      <strong>{{ t('分享测线结果', 'Share the line check') }}</strong>
      <button type="button" :disabled="!ready" class="save-png" @click="download">
        {{ t('下载脱敏图 PNG', 'Save redacted PNG') }} ↓
      </button>
    </div>
    <p class="quiet">
      {{
        t(
          '仅在浏览器生成。图中只展示三个时段的 TCP 统计、验收状态和下一步。完整报告和档案请私下保存。',
          'Generated locally. Only TCP totals by period, the verdict and the next step appear in the image. Keep the full report and project file private.',
        )
      }}
    </p>
    <details>
      <summary>{{ t('预览分享图', 'Preview image') }}</summary>
      <canvas
        ref="canvas"
        width="1200"
        height="760"
        role="img"
        :aria-label="
          [
            data.title,
            ...data.windows.map(
              (w) => w.label + ' ' + w.ok + '/' + w.n + t('，未知 ', ', unknown ') + w.unknown,
            ),
            data.next,
          ].join(' · ')
        "
      ></canvas>
    </details>
    <p v-if="error" role="alert">
      {{
        t(
          '无法生成图片，请换用支持 Canvas 的浏览器。',
          'Image unavailable. Try a browser with Canvas support.',
        )
      }}
    </p>
    <CaseDraft :summary="data" :key="JSON.stringify(data)" />
  </section>
</template>

<style scoped>
.share-report {
  margin: 1rem 0 2rem;
  padding: 18px 20px;
  background: #192723;
  border: 1px solid #385044;
  border-radius: 10px;
  scroll-margin-top: 90px;
}
.share-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}
.guide .share-report .save-png {
  background: #bdfe88;
  color: #102019;
  font-weight: 650;
  min-height: 44px;
  margin: 0;
  border: 0;
}
.guide .share-report .save-png:hover {
  background: #d4ffb4;
}
.guide .share-report p {
  margin: 10px 0 0;
  line-height: 1.65;
}
.guide .share-report details {
  border: 0;
  padding: 0;
  margin: 0.5rem 0 0;
}
.share-report canvas {
  display: block;
  width: 100%;
  height: auto;
  margin-top: 0.6rem;
}
</style>
