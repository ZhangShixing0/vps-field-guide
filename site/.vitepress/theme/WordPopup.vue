<script setup>
import { ref, nextTick, onBeforeUnmount } from 'vue'
import { byId } from '../../glossary.mjs'
defineProps({ en: Boolean, url: String })
const word = ref(null),
  panel = ref(null)
let trigger
function place() {
  const dialog = panel.value
  if (!dialog?.open || !trigger) return
  const rect = trigger.getBoundingClientRect()
  const fit = (n, min, max) => Math.max(min, Math.min(n, max))
  const left = fit(
    rect.left + rect.width / 2 - dialog.offsetWidth / 2,
    16,
    innerWidth - dialog.offsetWidth - 16,
  )
  const below = rect.bottom + 13
  const y =
    below + dialog.offsetHeight <= innerHeight - 16 ? below : rect.top - dialog.offsetHeight - 13
  dialog.style.setProperty('--word-x', left + 'px')
  dialog.style.setProperty('--word-y', fit(y, 12, innerHeight - dialog.offsetHeight - 12) + 'px')
}
async function explain(event) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey
  )
    return
  const link = event.target.closest('a.term-mark')
  const entry = byId.get(link?.dataset.word)
  if (!entry) return
  event.preventDefault()
  trigger = link
  word.value = entry
  await nextTick()
  if (!panel.value) return
  trigger.focus({ preventScroll: true })
  panel.value.showModal()
  place()
  window.addEventListener('resize', place)
}
function cleanup() {
  window.removeEventListener('resize', place)
  trigger = null
}
onBeforeUnmount(cleanup)
defineExpose({ explain })
</script>
<template>
  <dialog
    ref="panel"
    class="word-popup"
    aria-labelledby="term-label"
    aria-describedby="term-definition"
    @click.self="panel.close()"
    @close="cleanup"
  >
    <div v-if="word" class="word-paper">
      <header>
        <div>
          <h2 id="term-label">{{ en ? word.en : word.zh }}</h2>
          <p v-if="word.full || (!en && word.en !== word.zh)" class="word-full">
            {{ word.full || word.en }}
          </p>
        </div>
        <button autofocus :aria-label="en ? 'Close definition' : '关闭解释'" @click="panel.close()">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
        </button>
      </header>
      <p id="term-definition">{{ en ? word.enText : word.cnText }}</p>
      <a :href="url + '#' + word.id" @click="panel.close()">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 5C7 3 4 3 2 4v12c3-1 5-1 8 1 3-2 5-2 8-1V4c-3-1-5-1-8 1v12" />
        </svg>
        {{ en ? 'View in VPS Glossary' : '在 VPS 小词典中查看' }} <span aria-hidden="true">→</span>
      </a>
    </div>
  </dialog>
</template>
