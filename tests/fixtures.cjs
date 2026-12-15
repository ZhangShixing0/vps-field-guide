const plan = ['11:00', '16:00', '20:30'].map((t) => '2026-10-01T' + t + ':00+08:00')
const m = { n: 30, ok: 30, unknown: 0, median: 155, p95: 165 }
exports.data = (scope) => ({
  scope,
  schema: 'vfg-2',
  count: 30,
  plan,
  missed: [],
  exit: 'untested',
  runs: plan.map((at) => ({
    at,
    slot: at,
    rows: (scope === 'buy' ? ['A', 'B'] : ['A']).map((target) => ({
      target,
      family: 'v4',
      port: 443,
      ping: m,
      tcp: m,
    })),
  })),
})
exports.snapshot = {
  schema: 'vfg-server-2',
  at: plan[2],
  ssh: 'ok',
  rebootMarker: false,
  defaults: {
    pubkeyauthentication: 'yes',
    passwordauthentication: 'no',
    kbdinteractiveauthentication: 'no',
  },
  ports: { tcp: [22, 443], udp: [] },
}
