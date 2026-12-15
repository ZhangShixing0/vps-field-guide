<script setup>
import { computed } from 'vue'
import { termPieces } from '../../inline-terms.mjs'
const props = defineProps({ text: { type: String, required: true }, omit: Array })
const parts = computed(() => termPieces(props.text, new Set(props.omit)))
</script>

<template>
  <template v-for="(part, i) in parts" :key="i">
    <a
      v-if="part.id"
      :href="'./glossary.html#' + part.id"
      target="_self"
      class="term-mark"
      :data-word="part.id"
      aria-haspopup="dialog"
      >{{ part.text }}</a
    ><template v-else>{{ part.text }}</template>
  </template>
</template>
