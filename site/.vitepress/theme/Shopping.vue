<script setup>
import { computed, ref, watch } from 'vue'
import TermText from './TermText.vue'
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
const uses = [
  ['web', '网页与 AI', 'Web and AI', 'M3 5h18v13H3z M8 21h8 M3 9h18 M6 7h.2 M9 7h.2'],
  ['video', '视频与下载', 'Video and files', 'M4 4h16v16H4z M10 8l6 4-6 4z'],
  ['private', '访问家中设备', 'Home devices', 'M2 11L12 3l10 8 M5 10v11h14V10 M10 21v-7h4v7'],
]
const more = ref(false)
const shown = computed(() =>
  offers.value.filter(
    (x, i) =>
      more.value ||
      i < 2 ||
      b.value.chosen === x.id ||
      x.m.runs.length ||
      Object.values(x.o).some(Boolean),
  ),
)
const ask = computed(() => {
  const { city, carrier, region } = b.value
  const source = [city, carrier].filter(Boolean).join(' / ')
  return t(
    '你好！我想了解' +
      (region || '这款') +
      '套餐。' +
      (source ? '我常用的网络在 ' + source + '。' : '') +
      '请问能提供同机房、同线路的测试地址和开放端口吗？是否允许低频 Ping 和 TCP 测试？有没有独立 IPv4 和网页救援控制台？还请确认用途限制、次年续费总价、上下行是否都计流量、超额处理、退款期限和用量限制。',
    'I’m considering ' +
      (region ? 'a plan in ' + region : 'this plan') +
      '. ' +
      (source ? 'I connect from ' + source + '. ' : '') +
      'May I run low-rate ping and TCP tests? Please provide a test host on the same route and an open port. Could you confirm dedicated IPv4, recovery console access, allowed uses, renewal costs, traffic accounting, overage fees and refund limits?',
  )
})
const sent = ref(false)
watch(ask, () => {
  sent.value = false
})
async function copyAsk() {
  const value = ask.value
  sent.value = (await props.copy(value)) && value === ask.value
}
const costs = computed(() => {
  const [a, b] = offers.value
  if (a.total === null || b.total === null) return ''
  const delta = Math.round((a.total - b.total) * 100) / 100
  if (delta === 0) return t('A 和 B 两年总价相同。', 'A and B cost the same over two years.')
  const cheaper = delta < 0 ? 'A' : 'B',
    other = delta < 0 ? 'B' : 'A'
  return t(
    '两年下来，' +
      cheaper +
      ' 比 ' +
      other +
      ' 少花 ' +
      Math.abs(delta) +
      ' ' +
      props.p.buy.currency +
      '。',
    cheaper +
      ' saves ' +
      Math.abs(delta) +
      ' ' +
      props.p.buy.currency +
      ' over two years compared with ' +
      other +
      '.',
  )
})
</script>
<template>
  <div class="buy-flow">
    <h2 id="needs">{{ t('按用途挑两款套餐', 'Find two plans for your needs') }}</h2>
    <div class="uses" role="group" :aria-label="t('主要用途', 'Main use')">
      <button
        v-for="[id, name, label, icon] in uses"
        :key="id"
        :aria-pressed="b.usage === id"
        @click="b.usage = id"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icon" /></svg>{{ t(name, label) }}
      </button>
    </div>
    <section class="market">
      <div class="market-heading">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path
            d="m5 8 11-5 11 5-11 5zM5 14l11 5 11-5M5 20l11 5 11-5"
            fill="none"
            stroke="currentColor"
            stroke-width="2.3"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
        </svg>
        <strong>XBuding VPS</strong><span>{{ t('第三方比价工具', 'Price finder') }}</span>
      </div>
      <div class="pick-note" aria-live="polite">
        <p v-if="b.usage === 'private'">
          <TermText
            :omit="['vps']"
            :text="
              t(
                '只想看家里硬盘的文件？先检查设备自带的远程访问功能，可能不用买 VPS。确实需要再查支持月付和独立 IP 的套餐。',
                'Check built-in remote access first. If you still need a VPS, look for monthly billing and a dedicated IP.',
              )
            "
          />
        </p>
        <p v-else-if="b.usage === 'video'">
          <TermText
            :omit="['vps']"
            :text="
              t(
                '先按地区和预算筛选，再看月流量。每天用 10 GB，每月约 300 GB。如果上传和下载都计费，转发同一份流量可能要算 600 GB。',
                'Check the data cap. At 10 GB a day, allow 300 GB a month or 600 GB if both directions count.',
              )
            "
          />
        </p>
        <p v-else>
          <TermText
            :omit="['vps']"
            :text="
              t(
                '先选地区和预算，勾选「有货」和「续费同价」。日常浏览或用在线 AI，可以从 1 核、1–2 GB 内存的月付套餐看起。',
                'Set a budget and region. Look for stock and same-price renewals. Try 1 core and 1–2 GB RAM, billed monthly.',
              )
            "
          />
        </p>
      </div>
      <div class="market-actions">
        <a
          class="visit-market"
          href="https://vps.xbuding.com/"
          rel="noopener noreferrer"
          target="_blank"
          >{{ t('去 XBuding 挑套餐', 'Browse XBuding') }}
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path
              d="M4 16 16 4M5 4h11v11"
              stroke="currentColor"
              stroke-width="2"
              fill="none"
            /></svg
        ></a>
        <a href="#compare">{{ t('已有套餐，直接比价', 'Compare my plans') }} ↓</a>
      </div>
    </section>
    <div class="market-note">
      <div>
        {{ t('手册实测过的商家', 'Providers in our case studies') }} ·
        <a
          href="https://vps.xbuding.com/?provider=racknerd"
          rel="noopener noreferrer"
          target="_blank"
          >RackNerd ↗</a
        >
        <a href="https://vps.xbuding.com/?provider=qqgnet" rel="noopener noreferrer" target="_blank"
          >QQG ↗</a
        >
      </div>
      {{
        t(
          'XBuding 部分链接有推广返佣。价格和退款条款请到商家官网核对。',
          'Some XBuding links earn commissions. Verify prices and refund terms with the provider.',
        )
      }}
    </div>
    <details class="personalize">
      <summary>
        {{ t('补充预算、地区和用量', 'Add your budget, location and usage') }}
        <small>{{ t('可选', 'Optional') }}</small>
      </summary>
      <p class="quiet">
        {{
          t(
            '与下方比价使用同一币种。只存到本机，不确定的数字可填 0。',
            'Use the currency selected below. Stored in this browser. Enter 0 for unknowns.',
          )
        }}
      </p>
      <div class="inputs">
        <label
          >{{ t('使用城市或地区（可留空）', 'City or region (optional)')
          }}<input
            v-model.trim="b.city"
            maxlength="40"
            :placeholder="t('例如西安', 'e.g. Seattle')"
        /></label>
        <label
          >{{ t('宽带或手机运营商', 'Internet or mobile provider')
          }}<input
            v-model.trim="b.carrier"
            maxlength="40"
            :placeholder="t('例如移动宽带', 'Your ISP')"
        /></label>
        <label
          >{{ t('希望服务器在哪个地区？', 'Preferred server region')
          }}<input
            v-model.trim="b.region"
            maxlength="40"
            :placeholder="t('不限也可以', 'Any is fine')"
        /></label>

        <label
          >{{ t('每年预算上限 · 0 表示未知', 'Annual limit · 0 means unknown')
          }}<input type="number" min="0" v-model.number="b.budget" step="0.01"
        /></label>

        <label
          >{{ t('使用人数', 'People') }}<input type="number" min="1" v-model.number="b.people"
        /></label>
        <label
          >{{ t('每月预计用量（GB）', 'Monthly billable GB, all users')
          }}<input type="number" min="0" v-model.number="b.gb"
        /></label>
      </div>
    </details>
  </div>
  <h2 id="compare">{{ t('算算两年要花多少钱', 'Compare two-year costs') }}</h2>
  <p>
    {{
      t(
        '对照商家报价填写。月付价乘 12 换成年价，不确定的留空。',
        'Enter annual costs in one currency. Multiply monthly rates by 12. Leave unknowns blank.',
      )
    }}
  </p>
  <div class="cost-head">
    <label
      >{{ t('统一币种', 'Currency') }}
      <select v-model="b.currency">
        <option v-for="c in ['CNY', 'USD', 'EUR', 'GBP', 'JPY', 'HKD']" :key="c">{{ c }}</option>
      </select></label
    ><small>{{ t('只改单位，不换算汇率', 'Labels only, no conversion') }}</small>
  </div>
  <div class="cost-grid">
    <section
      class="cost-plan"
      v-for="x of shown"
      :key="x.id"
      :aria-label="t('套餐 ', 'Plan ') + x.id"
    >
      <strong>{{ t('套餐 ', 'Plan ') }}{{ x.id }}</strong>
      <label
        >{{ t('首年总价', 'First year')
        }}<input
          placeholder="—"
          @focus="$event.target.select()"
          inputmode="decimal"
          type="number"
          step="0.01"
          min="0"
          :value="x.o.price || ''"
          @input="x.o.price = $event.target.valueAsNumber || 0"
      /></label>
      <label
        >{{ t('次年续费', 'Renewal')
        }}<input
          placeholder="—"
          @focus="$event.target.select()"
          inputmode="decimal"
          type="number"
          step="0.01"
          min="0"
          :value="x.o.renew || ''"
          @input="x.o.renew = $event.target.valueAsNumber || 0"
      /></label>
      <label
        >{{ t('月流量 GB', 'Monthly GB')
        }}<input
          placeholder="—"
          @focus="$event.target.select()"
          inputmode="decimal"
          type="number"
          min="0"
          :value="x.o.quota || ''"
          @input="x.o.quota = $event.target.valueAsNumber || 0"
      /></label>
      <div class="cost-value">
        {{ t('两年合计', 'Two years')
        }}<output>{{ x.total === null ? '—' : x.total + ' ' + b.currency }}</output>
      </div>
      <small v-if="b.budget > 0 && Math.max(x.o.price, x.o.renew) > b.budget">{{
        t('超过年度预算', 'Over annual budget')
      }}</small>
      <small v-if="b.gb > 0 && x.o.quota > 0 && x.o.quota < b.gb">{{
        t('月流量不足', 'Data cap too low')
      }}</small>
    </section>
  </div>
  <div class="cost-result" aria-live="polite">
    <template v-if="costs"
      ><strong>{{ costs }}</strong>
      {{
        t(
          '再看流量、退款条件和晚高峰表现。',
          'Check data limits, refunds and evening performance too.',
        )
      }}</template
    >
    <template v-else-if="offers.some((x) => x.o.price || x.o.renew)">{{
      t(
        '填完 A、B 的首年和续费价格，就能看到两年差价。',
        'Enter both first-year and renewal prices to see the difference.',
      )
    }}</template>
    <template v-else>{{
      t(
        '假设首年 180 元、续费 420 元，两年 600 元。每年 260 元的套餐，两年反而省 80 元。',
        'A plan at $30 now plus $70 on renewal costs $100. At $45 each year you save $10 over two years.',
      )
    }}</template>
  </div>
  <button v-if="shown.length < offers.length" class="add-offer" @click="more = true">
    {{ t('添加其他套餐（最多 6 个）', 'Add more plans (up to six)') }}
  </button>
  <div class="buy-next">
    <a :href="url('assistant#resume')">{{ t('让 AI 帮我比较', 'Compare with AI') }} →</a>
  </div>
  <h2 id="ask">{{ t('下单前，先问客服', 'Ask before you pay') }}</h2>
  <p>
    {{
      t(
        '把这段话发给两家客服。拿不到测试地址时，保留未知，优先选能短期试用的套餐。',
        'Ask both providers. If a test address is unavailable, leave the result unknown and favor a short trial.',
      )
    }}
  </p>
  <blockquote>{{ ask }}</blockquote>
  <button class="copy-ask" @click="copyAsk">
    {{
      sent
        ? t('已复制，粘贴给客服', 'Copied · Paste into support chat')
        : t('复制询问模板', 'Copy questions')
    }}
  </button>
  <p>
    {{
      t(
        '按刚才的 A、B 顺序填写获准使用的测试地址。用你自己的网络，分别在平峰、下午和晚高峰测一次。',
        'Keep the A/B order for authorized targets. Test from your network off peak, in the afternoon and in the evening.',
      )
    }}
  </p>
  <a :href="url('measure')">{{ t('去测候选线路', 'Test both routes') }} →</a>
  <h2 id="decision">{{ t('对照结果再决定', 'Review the results') }}</h2>
  <p>
    {{
      t(
        '点开对应套餐，核对商家答复和测线结果。商品页只填无参数的公开链接，供你选择交给 AI 核对。',
        'Open each plan to review the answers and test results. Only add public product links without parameters if you want to share them with AI.',
      )
    }}
  </p>
  <details v-for="x in shown" :key="x.id" class="offer-review">
    <summary>
      {{ x.id }} ·
      {{ x.total === null ? t('价格待确认', 'Price unknown') : x.total + ' ' + b.currency }} ·
      {{ x.m.n ? 'TCP ' + x.m.ok + '/' + x.m.n : t('未测', 'Untested') }}
    </summary>
    <label
      >{{ t('公开商品页（可选）', 'Public product URL (optional)')
      }}<input type="url" v-model.trim="x.o.url" placeholder="https://…" maxlength="400"
    /></label>
    <p v-if="x.o.url && !publicLink(x.o.url)">
      {{ t('只保留无参数的公开 HTTPS 链接。', 'Use a public HTTPS URL without parameters.') }}
    </p>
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
  <p v-if="offers.some((x) => x.m.n || x.o.price)" class="notice">
    {{
      shortlist.length
        ? t(
            '满足已填条件的候选，按最差时段 TCP P95 从低到高，同值优先续费便宜的套餐。',
            'Eligible under entered constraints, ordered by lowest worst-window TCP P95, then renewal. ',
          ) + shortlist.map((x) => x.id + ' (' + x.m.worst + ' ms)').join(' → ')
        : t(
            '还不能推荐哪一个。打开上面的套餐，看看还缺哪些信息。',
            'No supported shortlist yet. Check missing windows and terms.',
          )
    }}
  </p>
  <label
    >{{ t('我的选择', 'My choice') }}
    <select v-model="b.chosen">
      <option value="">{{ t('还没决定', 'Undecided') }}</option>
      <option v-for="x in shown" :key="x.id">{{ x.id }}</option>
    </select></label
  >
  <table v-if="offers.some((x) => x.m.n || x.o.price)">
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
<style src="./shopping.css"></style>
