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
    for (const [width, lang] of [
      [1360, ''],
      [390, 'en/'],
      [390, ''],
      [1360, 'en/'],
    ]) {
      const p = await b.newPage({ viewport: { width, height: 850 } })
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('console', (m) => {
        if (/hydration/i.test(m.text())) errors.push(m.text())
      })
      p.setDefaultTimeout(20000)
      const base = root + lang
      const fit = async () =>
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.url())
      await p.goto(base + 'plan.html', { waitUntil: 'networkidle' })
      await fit()
      if (process.env.VFG_SHOTS)
        await p.screenshot({
          path: process.env.VFG_SHOTS + 'plan' + width + (lang ? 'en' : 'zh') + '.png',
        })
      await p.check('[name=stage][value=new]')
      await p.check('[name=device][value=multi]')
      await p.click('.guide .primary')
      await p.check('[name=address][value=public]')
      await p.check('[name=backup][value=host]')
      await p.check('[name=exit][value=fixed]')
      await p.click('.guide .primary')
      assert.equal(await p.locator('.leg').count(), 8)
      await p.locator('.leg input').first().check()
      await p.reload({ waitUntil: 'networkidle' })
      assert(await p.locator('.leg input').first().isChecked())
      await fit()
      await p.click('.trail a[href$="assistant.html"]')
      await p
        .locator('.guide details')
        .first()
        .evaluate((x) => (x.open = true))
      assert.match(
        await p.locator('.guide details pre').first().innerText(),
        /deploy-personal-vps\/SKILL.md/,
      )
      assert.equal((await download(p, p.locator('.guide a[download]'))).subarray(0, 2).toString(), 'PK')
      await p.click('.trail a[href$="measure.html"]')
      await fit()
      assert.match(await p.locator('.guide pre').innerText(), /11:00,16:00,20:30/)
      await p.locator('.inputs input').first().fill('16:00;invalid')
      assert.equal(await p.locator('.guide pre').count(), 0)
      assert.equal((await download(p, p.locator('.guide a[download]'))).subarray(0, 2).toString(), 'PK')
      await p.click('.trail a[href$="report.html"]')
      const at = '2026-12-09T16:00:00+08:00',
        m = { n: 2, ok: 2, unknown: 0, median: 1, p95: 1 }
      const d = {
        schema: 'vfg-2',
        count: 2,
        plan: [at],
        missed: [],
        exit: 'mismatch',
        secret: 'DO_NOT_EXPORT',
        runs: [
          {
            slot: at,
            at,
            rows: [
              {
                target: 'A',
                family: 'v4',
                port: 443,
                ping: m,
                tcp: { ...m, ok: 0, median: null, p95: null },
              },
            ],
          },
        ],
      }
      const input = p.locator('.guide input[type=file]')
      if (process.env.VFG_SAMPLE) {
        await input.setInputFiles(process.env.VFG_SAMPLE)
        await p.waitForSelector('.guide tbody td')
      }
      await input.setInputFiles({
        name: 'sample.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(d)),
      })
      await p.waitForSelector('.guide tbody td')
      await input.setInputFiles({
        name: 'bad.json',
        mimeType: 'application/json',
        buffer: Buffer.from('{}'),
      })
      assert.match(await p.locator('.guide table').innerText(), /100.0%/)
      const snapshot = {
        schema: 'vfg-server-2',
        at,
        ssh: 'ok',
        defaults: {
          pubkeyauthentication: 'yes',
          passwordauthentication: 'no',
          kbdinteractiveauthentication: 'no',
        },
        ports: { tcp: [443], udp: [] },
        rebootMarker: false,
        secret: 'DO_NOT_EXPORT',
      }
      await input.setInputFiles({
        name: 'server.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(snapshot)),
      })
      await p
        .getByText(/pubkeyauthentication · yes/)
        .first()
        .waitFor()
      await p.locator('.checkline select').first().selectOption('pass')
      const report = (await download(p, p.locator('.guide .primary'))).toString()
      assert.match(report, /失败项|Failed checks/)
      assert.match(report, /sshd -t · ok/)
      assert(!report.includes('DO_NOT_EXPORT'))
      await fit()
      if (width === 390) await p.click('.mobile-lang')
      else {
        await p.locator('.VPNavBarTranslations').first().hover()
        await p.locator('.VPNavBarTranslations a').first().click()
      }
      await p.waitForURL(root + (lang ? '' : 'en/') + 'report.html')
      await p.waitForSelector('.guide tbody td')
      assert.equal(await p.locator('.checkline select').first().inputValue(), 'pass')
      console.log('PASS', width, lang || 'zh', live ? 'public' : 'local')
      await p.close()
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
