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
    (live ? 'https://zhangshixing0.github.io' : 'http://127.0.0.1:' + server.address().port) +
    prefix
  const b = await chromium.launch({ channel: 'chrome' }),
    errors = []
  try {
    const fx = require('./fixtures.cjs')
    if (!live) {
      // Simulate the interval between the first paint and loading the Vue bundle.
      const pending = await b.newPage({ javaScriptEnabled: false })
      for (const l of ['', 'en/']) {
        for (const [path, controls] of [
          ['', '.board button'],
          ['assistant.html', '.guide button'],
          ['diagnose.html', '.choice'],
        ]) {
          await pending.goto(root + l + path)
          const buttons = pending.locator(controls)
          assert((await buttons.count()) > 0)
          assert.equal(await pending.locator(controls + ':enabled').count(), 0)
          if (!path)
            assert.match(
              await pending.locator('.b-copy a.primary').getAttribute('href'),
              /stage=new/,
            )
        }
      }
      await pending.close()
      console.log('PASS pre-hydration controls and links')
    }
    for (const [width, l] of [
      [1360, ''],
      [390, 'en/'],
      [390, ''],
    ]) {
      const ctx = await b.newContext({ viewport: { width, height: 844 } })
      const p = await ctx.newPage()
      p.setDefaultTimeout(live ? 45000 : 8500)
      p.on('pageerror', (e) => {
        console.log(p.url(), e.stack)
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
          if ((await el('.ac-tools button').isVisible()) && !(await el('.trail').isVisible()))
            await click('.ac-tools button')
          await click('.trail a[href$="/' + id + '.html"]')
          await p.waitForURL('**/' + id + '.html')
          await el(id === 'assistant' ? '.coach' : '.filebar').waitFor()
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
      console.log('assistant', width, l)
      await p.goto(root + l + 'assistant.html')
      await el('[data-choice=new]').waitFor()
      await fit()
      assert(!(await el('.filebar').isVisible()))
      assert((await el('.ac-fast button').boundingBox()).y < 800)
      const snap = async (name) => {
        if (process.env.VFG_PREVIEW)
          await p.screenshot({
            path:
              process.env.VFG_PREVIEW + '-' + width + '-' + (l ? 'en' : 'zh') + '-' + name + '.png',
            fullPage: true,
          })
      }
      await snap('start')
      await p.setViewportSize({ width: 320, height: 740 })
      await fit()
      await p.setViewportSize({ width, height: 844 })
      // Exercise browser denial without touching the operator's clipboard.
      await p.evaluate(() =>
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: async () => {
              throw Error('denied')
            },
          },
        }),
      )
      await click('.ac-fast button')
      assert.match(await el('.ac-paper textarea').inputValue(), /VPS/)
      await click('[role=alert] button')
      await el('.ac-example').waitFor()
      await p.reload()
      await p.evaluate(() =>
        Object.defineProperty(navigator, 'clipboard', {
          value: {
            writeText: async (s) => {
              window.copiedPrompt = s
            },
          },
        }),
      )
      await click('[data-choice=new]')
      await snap('tools')
      await click('[data-choice=local]')
      await el('.ac-copy').waitFor()
      assert.equal(await p.locator('.ac-devices, .ac-content [aria-pressed]').count(), 0)
      const msg = await el('.ac-paper pre').innerText()
      assert.match(msg, /unbox.html/)
      assert.match(msg, l ? /Skip confirmed details/ : /不要重复询问/)
      assert((await el('.ac-copy').boundingBox()).y < 800)
      await fit()
      await snap('preview')
      await click('.ac-copy')
      await el('.ac-example').waitFor()
      assert.equal(await p.evaluate(() => window.copiedPrompt), msg)
      await snap('sent')
      await p.reload()
      await click('[data-choice=buy]')
      await click('[data-choice=chat]')
      assert.match(await el('.ac-paper pre').innerText(), /buy.html/)
      await p.reload()
      await click('[data-choice=fix]')
      await click('[data-choice=chat]')
      assert.match(await el('.ac-paper pre').innerText(), /diagnose.html/)
      console.log('buyer', width, l)
      assert.equal(await p.evaluate(() => localStorage.getItem('vfg.21')), null)
      await p.goto(root + l)
      await p.locator('.toggle button').first().click()
      assert.equal(await p.locator('.reading').count(), 1)
      await p.locator('.toggle button').last().click()
      assert.equal(await p.locator('.fault').count(), 6)
      await p.locator('.periods button').first().click()
      assert.equal(await p.locator('.fault').count(), 0)
      await p.setViewportSize({ width: 768, height: 844 })
      await fit()
      await p.setViewportSize({ width, height: 844 })
      await p.locator('.tabs button').first().click()
      await p.locator('.b-copy a.primary').click()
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
      await el('.ac-resume').waitFor()
      await tab('buy')
      await click('a[href$="assistant.html#resume"]')
      await el('select[aria-label=Step]').waitFor()
      await click('.ac-content button.ac-link')
      await el('.ac-resume').waitFor()
      await click('.ac-resume')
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
      assert((await el('.start-task button').boundingBox()).y < 800)
      await click('.preferences > summary')
      await click('.advanced > summary')
      await el('select[name=address]').selectOption('public')
      await el('input[value=multi]').check()
      await click('button.primary')
      assert.equal((await state()).data, null)
      assert.match(await el('.task a').getAttribute('href'), /unbox.html$/)
      await click('.actions button.primary')
      assert.match(await el('.task a').getAttribute('href'), /measure.html$/)
      await click('.actions button:not(.primary)')
      await click('.ac-foot button[aria-controls=skill]')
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
      assert.equal(await p.locator('.save-png').count(), 0)
      await upload(fx.data('buy'), /未导入|rejected/)
      assert.equal(await p.locator('.save-png').count(), 0)
      const sample = structuredClone(fx.data('host'))
      sample.runs[2].rows[0].tcp = { ...sample.runs[2].rows[0].tcp, ok: 24 }
      await upload(sample, ok)
      await click('#share summary')
      await fit()
      const png = await download(p, el('.save-png'))
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
      assert.equal(png.readUInt32BE(16), 1200)
      assert.equal(png.readUInt32BE(20), 760)
      assert.match(await el('#share canvas').getAttribute('aria-label'), /24\/30/)
      if (process.env.VFG_EXAMPLE && !live && width === 390)
        fs.writeFileSync(process.env.VFG_EXAMPLE + (l ? '.en' : '') + '.png', png)
      await upload(fx.data('host'), ok)
      assert.doesNotMatch(await el('#share canvas').getAttribute('aria-label'), /24\/30/)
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
      await p.goto(root + l + 'buy.html')
      await el('#compare').waitFor()
      assert.equal((await state()).buy.city, 'Example')
      await p.goto(root + l + 'plan.html?stage=new')
      await el('.stepfocus').waitFor()
      assert.equal((await state()).kind, 'host')
      assert.equal(await p.evaluate(() => JSON.parse(localStorage['vfg.21']).files.length), 2)
      await p.goto(root + l + 'buy.html')
      await el('#compare').waitFor()
      assert.equal((await state()).buy.city, 'Example')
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
