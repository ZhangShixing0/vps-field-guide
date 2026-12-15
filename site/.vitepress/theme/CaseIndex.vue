<script setup>
import { computed, onMounted, ref } from 'vue'
import { withBase, useData } from 'vitepress'
import { records, grades } from '../../../knowledge/records.mjs'
import { link } from '../../coach.mjs'
import { issueForm } from '../../support.mjs'
const { lang } = useData(),
  en = computed(() => lang.value === 'en'),
  t = (zh, eng) => (en.value ? eng : zh)
const filter = ref('all'),
  ready = ref(false)
onMounted(() => (ready.value = true))
const url = (id) => withBase('/' + link(id, en.value))
const rows = computed(() =>
  records.filter((c) => filter.value === 'all' || filter.value === c.grade),
)
</script>
<template>
  <section class="case-index">
    <h2 id="library">{{ t('按证据找案例', 'Find a case') }}</h2>
    <div class="case-filter" role="group" aria-labelledby="library">
      <button
        v-for="(label, id) in { all: ['全部', 'All'], ...grades }"
        :key="id"
        :aria-pressed="filter === id"
        :disabled="!ready"
        @click="filter = id"
      >
        {{ label[+en] }}
      </button>
    </div>
    <div class="case-row" v-for="c in rows" :key="c.id">
      <small>{{ grades[c.grade][+en] }} · {{ c.name }}</small>
      <strong>{{ c.title[+en] }}</strong>
      <p>{{ c.note[+en] }}</p>
      <div>
        <a :href="url(c.route)">{{ t('我也遇到了', 'Troubleshoot this') }} →</a>
        <a v-if="c.grade === 'reported'" :href="c.href" target="_blank" rel="noopener noreferrer"
          >{{ t('社区原帖', 'Original post') }} ↗</a
        >
        <a v-else :href="'#' + c.id">{{ t('查看实测', 'Read the notes') }} ↓</a>
      </div>
    </div>
    <p>
      {{
        t(
          '欢迎补充不同结果。公开发布前请移除地址、凭据和原始日志。',
          'Different results are welcome. Omit addresses, credentials and raw logs before posting publicly.',
        )
      }}
    </p>
    <a :href="issueForm" target="_blank" rel="noopener noreferrer"
      >{{ t('提交自己的对照记录', 'Contribute a comparison') }} ↗</a
    >
  </section>
</template>
