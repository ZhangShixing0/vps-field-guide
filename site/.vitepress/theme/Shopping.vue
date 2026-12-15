<script setup>
import { computed } from 'vue'
import { compare, publicLink } from '../../journey.mjs'
const props = defineProps(['p', 'en', 'url', 'copy'])
const emit = defineEmits(['purchase'])
const t = (a, b) => (props.en ? b : a),
  b = computed(() => props.p.buy),
  offers = computed(() => compare(props.p, props.en))
const shortlist = computed(() =>
  offers.value
    .filter((x) => !x.notes.length)
    .sort((a, b) => a.m.worst - b.m.worst || a.o.renew - b.o.renew),
)
const ask = computed(() =>
  t(
    '你好，我从 ' +
      (b.value.city || '所在地') +
      ' 的 ' +
      (b.value.carrier || '常用网络') +
      ' 使用，想了解 ' +
      (b.value.region || '候选地区') +
      ' 套餐。请问有同机房同线路、允许低频 Ping 和 TCP 测试的地址和开放端口吗？是否有独立 IPv4、网页救援控制台？请确认用途限制、续费总价、双向流量计费、超额处理、退款期限和流量门槛。',
    'I connect from ' +
      (b.value.city || 'my area') +
      ' via ' +
      (b.value.carrier || 'my provider') +
      '. For ' +
      (b.value.region || 'this region') +
      ', may I run low-rate ICMP and TCP tests? Please provide a matching test host and open port. Confirm IPv4, console recovery, permitted uses, renewal total, traffic accounting, overage and refund limits.',
  ),
)
</script>
<template>
  <div class="kicker">{{ t('买前 · 先算需求', 'Before buying · Your needs') }}</div>
  <div class="inputs">
    <label
      >{{ t('使用城市或地区（可留空）', 'City or region (optional)')
      }}<input v-model.trim="b.city" maxlength="40" :placeholder="t('例如西安', 'e.g. Seattle')"
    /></label>
    <label
      >{{ t('宽带或手机运营商', 'Internet or mobile provider')
      }}<input v-model.trim="b.carrier" maxlength="40" :placeholder="t('例如移动宽带', 'Your ISP')"
    /></label>
    <label
      >{{ t('希望出口在哪个地区？', 'Preferred exit region')
      }}<input v-model.trim="b.region" maxlength="40" :placeholder="t('不限也可以', 'Any is fine')"
    /></label>
    <label
      >{{ t('主要用途', 'Main use')
      }}<select v-model="b.usage">
        <option value="web">{{ t('网页、AI 和日常办公', 'Web, AI and work') }}</option>
        <option value="video">{{ t('视频或大文件', 'Video or large files') }}</option>
        <option value="private">{{ t('访问自己的内网', 'Private resources') }}</option>
      </select></label
    >
    <label
      >{{ t('每年预算上限 · 0 表示未知', 'Annual limit · 0 means unknown')
      }}<input type="number" min="0" v-model.number="b.budget"
    /></label>
    <label
      >{{ t('统一计价币种', 'One currency for all offers')
      }}<select v-model="b.currency">
        <option v-for="c in ['CNY', 'USD', 'EUR', 'GBP', 'JPY', 'HKD']" :key="c">{{ c }}</option>
      </select></label
    >
    <label
      >{{ t('使用人数', 'People') }}<input type="number" min="1" v-model.number="b.people"
    /></label>
    <label
      >{{ t('每月预计总计费流量 GB', 'Monthly billable GB, all users')
      }}<input type="number" min="0" v-model.number="b.gb"
    /></label>
  </div>
  <div class="advice">
    <strong>{{ t('先看这些套餐', 'What to shortlist') }}</strong>
    <p>
      {{
        t(
          '从带救援控制台、独立 IPv4、可短期试用的基础套餐开始。优先比较实际使用地到目标地区的表现。',
          'Start with console recovery, public IPv4 and a short trial. Compare routes from your real network to the desired region.',
        )
      }}
    </p>
    <p>
      {{
        b.usage === 'private'
          ? t(
              '只需回家访问 NAS 时，先评估已有设备能否直接组网，可能无需购买 VPS。',
              'For home access, check whether existing devices can form a private network without a VPS.',
            )
          : b.usage === 'video' || b.people > 1
            ? t(
                '多人或视频优先核对流量、持续带宽和并发限制。用实际文件试传。',
                'For video or shared use, check quotas, sustained speed and concurrency with real transfers.',
              )
            : t(
                '个人轻量使用可以从 1 核、1–2 GB 内存的候选开始试。先验证晚高峰，再决定是否升级。',
                'For light personal use, try a 1-core, 1–2 GB candidate. Check peak performance before upgrading.',
              )
      }}
    </p>
    <p>
      {{
        t(
          '例如每天合计传输 10 GB，30 天约 300 GB。若套餐双向计费，转发同一份数据可能进出各计一次。',
          'At 10 GB daily, 30 days is about 300 GB. A relay may count both incoming and outgoing bytes.',
        )
      }}
    </p>
  </div>
  <h2 id="ask">{{ t('复制给商家，先拿到测试地址', 'Ask for a test endpoint') }}</h2>
  <p>{{ ask }}</p>
  <button @click="copy(ask)">{{ t('复制询问模板', 'Copy questions') }}</button>
  <p>
    {{
      t(
        '先记好 A、B 对应的套餐，测线时按同一顺序输入。没有测试地址就保留未知，优先短周期。',
        'Keep the same A/B order when testing. If targets are unavailable, leave results unknown and prefer a short term.',
      )
    }}
  </p>
  <a :href="url('measure')">{{ t('去测候选线路', 'Measure candidates') }} →</a>
  <h2 id="compare">{{ t('比较套餐', 'Compare offers') }}</h2>
  <p>
    {{
      t(
        '按同一币种、同一周期手填。可粘贴公开商品页供 AI 核对，网页不会自动抓取。不要填带账号、令牌或查询参数的链接。',
        'Use one currency and billing period. Optional public product links go to your AI prompt for review. No automatic scraping. Omit private or signed URLs.',
      )
    }}
  </p>
  <details v-for="x in offers" :key="x.id" :open="x.id === 'A' || undefined">
    <summary>
      {{ x.id }} · {{ x.o.price || '—' }} {{ b.currency }} ·
      {{ x.m.n ? 'TCP ' + x.m.ok + '/' + x.m.n : t('未测', 'Untested') }} ·
      {{ x.notes[0] || t('可比较', 'Comparable') }}
    </summary>
    <label
      >{{ t('公开商品页（可选）', 'Public product URL (optional)')
      }}<input type="url" v-model.trim="x.o.url" placeholder="https://…" maxlength="400"
    /></label>
    <p v-if="x.o.url && !publicLink(x.o.url)">
      {{ t('只保留无参数的公开 HTTPS 链接。', 'Use a public HTTPS URL without parameters.') }}
    </p>
    <div class="inputs">
      <label
        >{{ t('首年总价', 'First year')
        }}<input type="number" min="0" v-model.number="x.o.price" /></label
      ><label
        >{{ t('续费年价', 'Annual renewal')
        }}<input type="number" min="0" v-model.number="x.o.renew" /></label
      ><label
        >{{ t('每月流量 GB', 'Monthly GB')
        }}<input type="number" min="0" v-model.number="x.o.quota"
      /></label>
    </div>
    <label
      ><input type="checkbox" v-model="x.o.terms" />{{
        t(
          '已核对用途、地址、控制台、流量和退款条件',
          'Use, address, console, quota and refund terms checked',
        )
      }}</label
    >
    <ul>
      <li v-for="n in x.notes" :key="n">{{ n }}</li>
    </ul>
  </details>
  <p class="notice">
    {{
      shortlist.length
        ? t(
            '满足已填条件的候选，按最差时段 TCP P95 从低到高，同值优先续费便宜的套餐。',
            'Eligible under entered constraints, ordered by lowest worst-window TCP P95, then renewal. ',
          ) + shortlist.map((x) => x.id + ' (' + x.m.worst + ' ms)').join(' → ')
        : t(
            '目前没有证据充分的候选。先补测或核对条款。',
            'No supported shortlist yet. Check missing windows and terms.',
          )
    }}
  </p>
  <label
    >{{ t('我的选择', 'My choice') }}
    <select v-model="b.chosen">
      <option value="">{{ t('还没决定', 'Undecided') }}</option>
      <option v-for="x in offers" :key="x.id">{{ x.id }}</option>
    </select></label
  >
  <table>
    <thead>
      <tr>
        <th>{{ t('候选', 'Offer') }}</th>
        <th>{{ t('首年 / 续费', 'First / renewal') }}</th>
        <th>TCP</th>
        <th>{{ t('最慢一轮 P95', 'Worst P95') }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="x in offers.filter((x) => x.o.price || x.m.n)" :key="x.id">
        <td>{{ x.id }}</td>
        <td>{{ x.o.price || '—' }} / {{ x.o.renew || '—' }}</td>
        <td>{{ x.m.ok }} / {{ x.m.n }}</td>
        <td>{{ Number.isFinite(x.m.worst) && x.m.ok ? x.m.worst + ' ms' : '—' }}</td>
      </tr>
    </tbody>
  </table>
  <p>
    {{
      t(
        '每个时段至少 30 次有效尝试才参与排序。结果仅供初筛，请在退款期内复测实机。',
        'Ranking requires 30 known trials per window. This only screens candidates. Retest the delivered VPS before the refund deadline.',
      )
    }}
  </p>
  <button class="primary" @click="emit('purchase')">
    {{ t('已经买好，建立实机档案', 'Purchased · start a server file') }} →
  </button>
</template>
