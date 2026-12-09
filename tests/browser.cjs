// Optional browser QA. Run from repo root with Playwright and Chrome installed.
const { chromium } = require('playwright')
const fs = require('node:fs'),
  http = require('node:http'),
  assert = require('node:assert/strict')
const dir = 'site/.vitepress/dist/',
  prefix = '/vps-field-guide/'
const server = http.createServer((req, res) => {
  let n = new URL(req.url, 'http://localhost').pathname.slice(prefix.length)
  if (n.endsWith('/') || !n) n += 'index.html'
  if (
    !/^[a-zA-Z0-9_./-]+$/.test(n) ||
    n.includes('..') ||
    !fs.existsSync(dir + n) ||
    !fs.statSync(dir + n).isFile()
  ) {
    res.statusCode = 404
    return res.end()
  }
  res.setHeader(
    'Content-Type',
    {
      js: 'text/javascript',
      css: 'text/css',
      html: 'text/html; charset=utf-8',
      svg: 'image/svg+xml',
      webp: 'image/webp',
      zip: 'application/zip',
    }[n.split('.').pop()] || 'application/octet-stream',
  )
  res.end(fs.readFileSync(dir + n))
})
async function download(p, locator) {
  const [file] = await Promise.all([p.waitForEvent('download'), locator.click()])
  return fs.readFileSync(await file.path())
}
async function main() {
  const live = process.argv.includes('--live')
  if (!live) await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const root =
    (live ? 'https://zhangshixing0.github.io' : 'http://127.0.0.1:' + server.address().port) + prefix
  const b = await chromium.launch({ channel: 'chrome' }),
    errors = []
  try {
    const fx = require('./fixtures.cjs')
    for (const [width, l] of [
      [1360, ''],
      [390, 'en/'],
      [390, ''],
    ]) {
      const ctx = await b.newContext({ viewport: { width, height: 844 } })
      const p = await ctx.newPage()
      p.setDefaultTimeout(6500)
      p.on('pageerror', (e) => {
        console.log(e.message)
        errors.push(e.message)
      })
      p.on('dialog', (d) => d.accept())
      const el = (s) => p.locator('.guide ' + s).first(),
        click = (s) => el(s).click(),
        state = () =>
          p.evaluate(() => {
            let x = JSON.parse(localStorage['vfg.21'])
            return x.files[x.idx]
          }),
        tab = async (id) => {
          await click('.trail a[href$="/' + id + '.html"]')
          await p.waitForURL('**/' + id + '.html')
          await el('.filebar').waitFor()
        }
      const file = (x) => ({
        name: 'test.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(x)),
      })
      const upload = async (x, re) => {
        await el('.evidence').setInputFiles(file(x))
        await p.locator('.guide [role=status]').filter({ hasText: re }).waitFor()
        await click('[role=status] button')
      }
      const ok = /已导入|Imported/
      const fit = async () =>
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.url())
      console.log('buyer', width, l)
      await p.goto(root + l)
      await p.locator('a[href$="/buy.html"]:visible').first().click()
      await el('#compare').waitFor()
      await fit()
      await el('.inputs input').fill('Example')
      const offer = p
        .locator('.guide details')
        .filter({ has: p.locator('input[type=url]') })
        .first()
      for (const [i, n] of [30, 40, 500].entries())
        await offer.locator('input[type=number]').nth(i).fill(String(n))
      await offer.locator('input[type=checkbox]').check()
      await tab('assistant')
      await el('select[aria-label=Step]').selectOption('1')
      assert.match(await el('pre').textContent(), /buy.html#ask/)
      await tab('measure')
      for (const n of ['field-windows', 'field-tools']) {
        const a = el('a[href$="' + n + '.zip"]')
        await a.evaluate((a) => {
          if (a.closest('details')) a.closest('details').open = true
        })
        assert.equal((await download(p, a)).slice(0, 2).toString(), 'PK')
      }
      assert.match(await p.locator('.guide').textContent(), /--scope buy.*11:00,16:00,20:30/)
      await upload(fx.data('buy'), ok)
      await fit()
      await tab('buy')
      assert.equal((await state()).buy.city, 'Example')
      await click('button.primary')
      await el('select[name=address]').selectOption('public')
      await el('input[value=multi]').check()
      await click('button.primary')
      assert.equal((await state()).data, null)
      await click('.actions button.primary')
      await click('.actions button:not(.primary)')
      await el('a[download]').waitFor()
      assert((await state()).help)
      assert.match(await el('pre').textContent(), /Blocked here|我卡在这里/)
      assert((await download(p, el('a[download]'))).length > 100)
      await tab('plan')
      for (let i = 0; i < 6; i++) {
        const a = el('.task a')
        const url = await a.evaluate((a) => a.href)
        const res = await ctx.request.get(url)
        assert(res.ok())
        const hash = new URL(url).hash
        if (hash) assert((await res.text()).includes('id="' + hash.slice(1) + '"'), url)
        await click('.actions button.primary')
      }
      await tab('report')
      await upload(fx.data('buy'), /未导入|rejected/)
      await upload(fx.data('host'), ok)
      await upload({ ...fx.snapshot, ports: { tcp: [22], udp: [] } }, ok)
      const mark = async () => {
        for (const s of await p.locator('.checkline select').all()) await s.selectOption('pass')
      }
      await mark()
      assert.match(
        (await el('h2').innerText()) + (await p.locator('.guide').innerText()),
        /证据冲突|Conflicting evidence/,
      )
      await upload(fx.snapshot, ok)
      await mark()
      await fit()
      const first = el('.checkline select')
      await first.selectOption('fail')
      assert.match((await download(p, el('button.primary'))).toString(), /未通过|Failed/)
      await first.selectOption('pass')
      const report = (await download(p, el('button.primary'))).toString()
      assert.match(report, /本次所列检查通过|Recorded checks passed/)
      await click('.filebar summary')
      const copy = JSON.parse(await download(p, el('.filebar button')))
      const q = await b.newPage({ viewport: { width: 375, height: 812 } })
      await q.goto(root + l + 'plan.html')
      await q.locator('.transfer').setInputFiles(file(copy))
      await q.locator('.stepfocus').waitFor()
      await q.goto(root + l + 'report.html')
      await q
        .getByText(/本次所列检查通过|Recorded checks passed/)
        .first()
        .waitFor()
      await q.close()
      await ctx.close()
      console.log('PASS', width, l)
    }
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
    server.close()
  }
}
main().catch((e) => {
  console.error(e)
  server.close()
  process.exitCode = 1
})
