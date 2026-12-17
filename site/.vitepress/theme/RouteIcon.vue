<script setup>
defineProps({ step: String })
</script>

<template>
  <svg viewBox="0 0 48 48" class="route-icon" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
    <g v-if="step==='buy'">
      <circle cx="21" cy="21" r="15.5" fill="var(--glaze)"/>
      <path d="m33 33 10 10" stroke-width="4.3"/>
      <path d="m11 25 7-7 6 4 7-8" stroke="var(--accent)" stroke-width="3.6"/>
    </g>
    <g v-else-if="step==='access'">
      <rect x="4" y="7" width="40" height="34" rx="5" fill="var(--glaze)"/>
      <path d="M5 15h38"/>
      <path d="M11 11h.2m5 0h.2"/>
      <path d="m13 22 6 6-6 6m11 0h10" stroke="var(--accent)" stroke-width="3.5"/>
    </g>
    <g v-else-if="step==='build'">
      <path d="m24 3 20 10-20 10L4 13Z" fill="var(--glaze)"/>
      <path d="m4 23 20 10 20-10" stroke="var(--accent)" stroke-width="3.6"/>
      <path d="m4 33 20 10 20-10"/>
    </g>
    <g v-else-if="step==='verify'">
      <path d="M24 4Q15 10 7 10v13c0 11 8 17 17 21 9-4 17-10 17-21V10q-8 0-17-6Z" fill="var(--glaze)"/>
      <path d="m16 24 5 5 11-12" stroke="var(--accent)" stroke-width="3.8"/>
    </g>
    <g v-else>
      <rect x="4" y="6" width="40" height="30" rx="5" fill="var(--glaze)"/>
      <path d="M24 36v6m-9 0h18"/>
      <path d="M10 22h6l4-9 7 16 4-8h7" stroke="var(--accent)" stroke-width="3.1"/>
    </g>
  </svg>
</template>
