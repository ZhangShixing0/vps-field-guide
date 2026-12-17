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
    !/^[a-zA-Z0-9_@./-]+$/.test(n) ||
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
    const { chapters } = await import('../site/reading.mjs')
    if (!live) {
      // Simulate the interval between the first paint and loading the Vue bundle.
      const pending = await b.newPage({ javaScriptEnabled: false })
      for (const l of ['', 'en/']) {
        for (const [path, controls] of [
          ['', '.board button'],
          ['assistant.html', '.guide button'],
          ['diagnose.html', '.choice'],
          ['ip-check.html', '[data-exit]'],
          ['komari.html', '.up-monitor select, .up-monitor button'],
          ['week.html', '.week-python select, .week-python button'],
        ]) {
          await pending.goto(root + l + path)
          const buttons = pending.locator(controls)
          assert((await buttons.count()) > 0)
          assert.equal(await buttons.evaluateAll(nodes => nodes.filter(n => n.matches(':enabled')).length), 0)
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
      [1360, 'en/'],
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
          if ((await el('.coach').isVisible()) && !(await el('.trail').isVisible()))
            await click('.filebar > summary')
          await click('.trail a[href$="/' + id + '.html"]')
          await p.waitForURL('**/' + id + '.html')
          if (id === 'buy') await p.locator('.buy-more > summary').click()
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
      assert(!(await el('.filebar').evaluate((e) => e.open)))
      assert.equal(await el('[data-choice=new]').getAttribute('aria-pressed'), 'true')
      assert.equal(await p.locator('[data-choice=chat],[data-choice=local],.ac-switch').count(), 0)
      assert(await el('.ac-text').isVisible())
      const repo = 'https://github.com/ZhangShixing0/vps-field-guide'
      assert.equal(
        await el('.ac-text a[href$="AI-START-HERE.md"]').getAttribute('href'),
        repo + '/blob/main/AI-START-HERE.md',
      )
      assert.equal(await el('.ac-text a[href$="vps-field-guide"]').getAttribute('href'), repo)
      assert.match(await el('.ac-text').innerText(), /QQG/)
      assert.match(await el('.ac-source').getAttribute('href'), /unbox.html$/)
      assert((await el('.ac-copy').boundingBox()).y < 800)
      const snap = async (name) => {
        if (process.env.VFG_PREVIEW)
          await p.screenshot({
            path:
              process.env.VFG_PREVIEW + '-' + width + '-' + (l ? 'en' : 'zh') + '-' + name + '.png',
            fullPage: true,
          })
      }
      await snap('start')
      for (const [profile, pattern] of [
        ['audit', /只读授权|Read-only authorization/],
        ['small', /内存不足|OOM/],
        ['docker', /UFW/],
        ['setup', /QQG/],
      ]) {
        await el('[data-profile]').selectOption(profile)
        assert.match(await el('.ac-text').innerText(), pattern)
        await fit()
      }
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
      await click('.ac-copy')
      assert.match(await el('.ac-paper textarea').inputValue(), /VPS/)
      assert.equal(await p.locator('[data-saved-after]').count(), 0)
      await click('[role=alert] button')
      await el('.ac-example').waitFor()
      assert.equal(await el('[data-saved-after="prompt"] a').getAttribute('href'), 'https://github.com/ZhangShixing0/vps-field-guide')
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
      await click('[data-choice=quick]')
      assert.match(await el('pre').textContent(), /我是新手|I am new/)
      await click('[data-choice=new]')
      assert(await el('.ac-paper pre').evaluate((e) => e.scrollHeight <= e.clientHeight + 1))
      // Guard against inherited code block colors on the light and dark reading surfaces.
      const readable = () =>
        el('.ac-text').evaluate((e) => {
          const luminance = (css) =>
            css
              .match(/\d+/g)
              .slice(0, 3)
              .map((n) => Number(n) / 255)
              .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
              .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
          const style = getComputedStyle(e),
            fg = luminance(style.color),
            bg = luminance(style.backgroundColor)
          return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
        })
      for (const dark of [false, true]) {
        if (dark) await p.locator('.reader-mode').click()
        assert((await readable()) >= 4.5)
      }
      await p.locator('.reader-mode').click()
      const msg = await el('.ac-paper pre').textContent()
      assert.match(msg, /授权|authorization/)
      assert.match(msg, l ? /Skip confirmed details/ : /不要重复询问/)
      assert((await el('.ac-copy').boundingBox()).y < 800)
      await fit()
      await snap('preview')
      await click('.ac-copy')
      await el('.ac-example').waitFor()
      assert.equal(await p.evaluate(() => window.copiedPrompt), msg)
      assert.equal(
        await el('.ac-copy').evaluate((e) => getComputedStyle(e).color),
        'rgb(255, 255, 255)',
      )
      await snap('sent')
      await p.reload()
      await click('[data-choice=buy]')
      assert.match(await el('.ac-source').getAttribute('href'), /buy.html$/)
      assert.match(await el('.ac-paper pre').textContent(), /vps\.xbuding\.com/)
      await p.reload()
      await click('[data-choice=fix]')
      assert.match(await el('.ac-source').getAttribute('href'), /diagnose.html$/)
      assert.match(await el('.ac-field').getAttribute('href'), /cases.html#racknerd$/)
      const guide = (await download(p, el('.ac-down a[download]'))).toString('utf8')
      assert.match(guide, /=== AI-START-HERE.md ===/)
      assert(guide.includes('=== knowledge/README' + (l ? '.en' : '') + '.md ==='))
      for (const chapter of ['unbox', 'plan', 'cases', 'measure', 'week', 'ip-check', 'komari', 'faq', 'acceptance']) {
        assert(guide.includes('=== docs/' + chapter + (l ? '.en' : '') + '.md ==='))
      }
      await click('.ac-terminal')
      assert.match(await el('.ac-text').textContent(), /403/)
      assert.match(await el('.ac-source').getAttribute('href'), /global-ip-leak.html#terminal$/)
      await click('[data-choice=week]')
      assert.match(await el('.ac-text').textContent(), /week_watch\.py/)
      await click('.ac-source')
      await p.locator('.week-plan').waitFor()
      await fit()
      const preview = p.locator('.week-preview')
      await preview.locator('summary').click()
      const previewImage = preview.locator('img')
      await previewImage.evaluate(img => img.decode())
      assert((await previewImage.getAttribute('src')).endsWith(l ? 'windows-week.en.png' : 'windows-week.png'))
      await fit()
      await preview.locator('summary').click()
      const winKit = p.locator('.week-plan .win-week')
      if (await winKit.count()) {
        const windows = await download(p, winKit)
        assert(windows.includes(Buffer.from('FieldProbe.exe')) && windows.includes(Buffer.from('Week.cs')) && windows.includes(Buffer.from('WeekWindow.cs')) && windows.includes(Buffer.from('source/report.html')))
      }
      await p.locator('.week-python summary').click()
      await p.locator('.week-plan select').nth(1).selectOption('7')
      await p.locator('.week-plan select').nth(2).selectOption('cn')
      assert.match(await p.locator('.week-plan code').innerText(), /--days 7 --beijing/)
      await fit()
      const archive = await download(p, p.locator('.week-python a[download]'))
      assert(archive.includes(Buffer.from('week_watch.py')))
      assert(archive.includes(Buffer.from('ip_evidence.py')))
      assert(archive.includes(Buffer.from('report-template.txt')))
      await p.goto(root + l + 'ip-check.html')
      const address = p.locator('[data-exit]')
      const exitAdvice = p.locator('.up-ip .advice')
      await address.selectOption('no')
      assert.match(await exitAdvice.innerText(), /分流|routing/)
      await address.selectOption('yes')
      await p.locator('[data-source=first]').selectOption('hosting')
      await p.locator('[data-source=second]').selectOption('isp')
      assert.match(await exitAdvice.innerText(), /分歧|labels differ/)
      await p.locator('[data-source=second]').selectOption('hosting')
      assert.match(await exitAdvice.innerText(), /退款期|refund deadline/)
      assert.equal(await p.locator('.up-ip input').count(), 0)
      await fit()
      await p.goto(root + l + 'monitor.html')
      await p.locator('.monitor-page picture img').evaluate(img => img.decode())
      assert.equal(await p.locator('[data-saved-after]').count(), 0)
      assert.equal(await p.locator('.monitor-page .demo').getAttribute('href'), prefix + 'monitor-preview.html?lang=' + (l ? 'en' : 'zh'))
      await p.locator('.monitor-page a[href="#start"]').click()
      assert((await download(p, p.locator('#start a[href$="field-monitor.zip"]'))).includes(Buffer.from('field_monitor.py')))
      assert(await p.locator('[data-saved-after="monitor"]').isVisible())
      await fit()
      await p.locator('.monitor-page a[href$="komari.html"]').click()
      await p.waitForURL(root + l + 'komari.html')
      const guideImage = p.locator('img[alt^="Field Monitor"]')
      await guideImage.scrollIntoViewIfNeeded()
      await guideImage.evaluate(img => img.decode())
      assert.equal(await guideImage.evaluate(img => img.naturalWidth), 1280)
      const previewLink = p.locator('.monitor-kit a[target="_blank"]')
      const demoPage = await ctx.newPage()
      await demoPage.goto(await previewLink.evaluate(a=>a.href))
      await demoPage.locator('.board').waitFor()
      assert.equal(await demoPage.locator('html').getAttribute('lang'), l ? 'en' : 'zh-CN')
      await demoPage.locator('[data-action="area"]').last().click()
      await demoPage.locator('[data-action="time"]').last().click()
      assert.equal(await demoPage.locator('.tiles i').count(), 180)
      assert(await demoPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      await demoPage.close()
      const pack=await download(p,p.locator('.monitor-kit a[href$="field-monitor.zip"]'))
      assert(await p.locator('[data-saved-after="monitor"]').isVisible())
      assert(pack.includes(Buffer.from('field_monitor.py')) && pack.includes(Buffer.from('monitor/panel.js')))
      // The dark panel must retain light controls even in the light reading theme.
      const monitorSummary = p.locator('.monitor-kit summary')
      await p.mouse.move(0, 0)
      const panelText = await monitorSummary.evaluate(el => getComputedStyle(el).color)
      assert.equal(panelText, 'rgb(188, 230, 220)')
      await monitorSummary.click()
      assert.match(await p.locator('.monitor-kit .instruction').textContent(), /Field Monitor/)
      await fit()
      await monitorSummary.click()
      assert.match(await p.locator('.up-monitor a').getAttribute('href'), /week.html$/)
      await p.locator('[data-monitor]').selectOption('host')
      assert.match(await p.locator('.up-monitor .advice').innerText(), /提醒|alerts may stop/)
      await p.locator('[data-monitor]').selectOption('fleet')
      await p.locator('.up-monitor summary').click()
      await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
        configurable: true, value: { writeText: async (s) => { window.promptText = s } },
      }))
      await p.locator('.up-monitor button').click()
      const prompt = await p.evaluate(() => window.promptText)
      assert.match(prompt, /独立观察点|independent observer/)
      assert.match(prompt, /AI-START-HERE\.md/)
      assert.equal(prompt, await p.locator('.up-monitor .instruction').textContent())
      await p.locator('[data-monitor]').selectOption('home')
      await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value: undefined}))
      await p.locator('.up-monitor button').click()
      assert.match(await p.locator('.up-monitor small').innerText(), /手动复制|manually/)
      await fit()
      await p.goto(root + l + 'assistant.html?stage=fix&symptom=0')
      await el('[data-choice=fix][aria-pressed=true]').waitFor()
      assert.match(await el('.ac-text').innerText(), /一个网站|One site/)
      await p.goto(root + l + 'assistant.html#skill')
      await el('#skill[open] a[download]').waitFor()
      console.log('buyer', width, l)
      assert.equal(await p.evaluate(() => localStorage.getItem('vfg.21')), null)
      await p.goto(root + l)
      assert.equal(await p.locator('.field-shortcuts a').count(), 3)
      assert.match(
        await p.locator('.b-copy a.primary').getAttribute('href'),
        /assistant.html\?stage=new$/,
      )
      await p.locator('.tabs button').last().click()
      assert.match(
        await p.locator('.field-shortcuts a').first().getAttribute('href'),
        /one-timeout.html$/,
      )
      await p.locator('.b-copy a.primary').click()
      await p.locator('.path-list a').first().waitFor()
      assert.equal(await p.locator('.path-list a').count(), 8)
      await fit()
      await p.locator('.path-list a[href$="/one-timeout.html"]').click()
      assert.equal(await p.locator('.observations [aria-pressed=true]').count(), 0)
      await p.locator('[data-result=unknown]').click()
      assert.equal(await p.locator('.case-draft').count(), 0)
      assert.match(await p.locator('.follow-up p').innerText(), /FlClash/)
      await p.locator('[data-result=works]').click()
      assert.match(
        await p.locator('.follow-up p').innerText(),
        /另一个常用网站|another familiar site/,
      )
      assert.match(await p.locator('.ask-next').getAttribute('href'), /result=works$/)
      await p.locator('[data-result=other]').click()
      const advice = await p.locator('.follow-up p').innerText()
      await p.locator('.case-draft summary').click()
      await p.locator('.case-draft select').first().selectOption('4')
      assert.match(await p.locator('.case-draft textarea').inputValue(), /移动数据|mobile data/)
      await p.evaluate(() =>
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: { writeText: async (v) => (window.publicDraft = v) },
        }),
      )
      await p.locator('.case-draft button').click()
      assert.equal(
        await p.evaluate(() => window.publicDraft),
        await p.locator('.case-draft textarea').inputValue(),
      )
      await fit()
      await p.locator('.ask-next').click()
      await el('.ac-record').waitFor()
      assert.match(await p.locator('.ai-reader h1').innerText(), /排查故障|Troubleshoot with AI/)
      assert((await el('.ac-text').textContent()).includes(advice))
      assert.match(await el('.ac-text').textContent(), /换节点就能打开|The other connection works/)
      assert.doesNotMatch(await el('.ac-text').textContent(), /Phone · mobile data|手机 · 移动数据/)
      await fit()
      if (width === 390) {
        await p.evaluate(() =>
          history.replaceState(history.state, '', location.href + '&notes=private-marker'),
        )
        await p.locator('.mobile-lang').click()
        await p.waitForURL(
          root + (l ? '' : 'en/') + 'assistant.html?stage=fix&issue=one-timeout&result=other',
        )
        await p.locator('.ac-record').waitFor()
        assert.match(
          await el('.ac-text').textContent(),
          l ? /换节点就能打开/ : /The other connection works/,
        )
        assert.doesNotMatch(p.url(), /private-marker/)
      }
      await p.goto(root + l + 'cases.html')
      await p.locator('.case-filter button:enabled').first().waitFor()
      assert.equal(await p.locator('.case-row').count(), 7)
      await p.locator('.case-filter button').last().click()
      assert.equal(await p.locator('.case-row').count(), 3)
      await fit()
      await p.goto(root + l)
      await p.setViewportSize({ width: 768, height: 844 })
      await fit()
      await p.setViewportSize({ width, height: 844 })
      await p.locator('.tabs button').first().click()
      await p.locator('.b-copy a.primary').click()
      const market = p.locator('.visit-market')
      await market.waitFor()
      await fit()
      assert.deepEqual(
        await market.evaluate((a) => [a.href, a.target, a.rel]),
        ['https://vps.xbuding.com/', '_blank', 'noopener noreferrer'],
      )
      assert((await market.boundingBox()).y < 800)
      assert.match(await p.locator('.buy-pick').innerText(), /@lengs4189/)
      assert.match(await p.locator('#market-note').innerText(), /返佣|commissions/)
      assert.equal(await p.locator('.buy-more .guide').count(), 0)
      await p.locator('.buy-more > summary').click()
      await el('#compare').waitFor()
      await fit()
      await click('.personalize > summary')
      await el('.inputs input').fill('Example')
      const plans = p.locator('.guide .cost-plan')
      assert.equal(await plans.count(), 2)
      assert.equal(await el('.cost-value output').textContent(), '—')
      for (const [i, n] of [30, 40, 500, 32, 32, 400].entries())
        await p.locator('.cost-plan input').nth(i).fill(String(n))
      assert.match(await el('.cost-value output').textContent(), /70 CNY/)
      assert.match(await el('.cost-result').innerText(), /B.*6 CNY/)
      await el('.cost-head select').selectOption('USD')
      assert.match(await el('.cost-result').innerText(), /B.*6 USD/)
      await click('.offer-review summary')
      await el('.offer-review input[type=checkbox]').check()
      await tab('assistant')
      await el('.ac-resume').waitFor()
      await tab('buy')
      await click('a[href$="assistant.html#resume"]')
      await el('select[data-step]').waitFor()
      assert.match(await el('pre').textContent(), /70 USD/)
      assert.match(await el('pre').textContent(), /64 USD/)
      assert.match(await el('pre').textContent(), /Example/)
      await click('[data-choice=new]')
      assert.doesNotMatch(await el('pre').textContent(), /Example|70 USD|64 USD/)
      await el('.ac-resume').waitFor()
      await click('.ac-resume')
      await el('select[data-step]').selectOption('1')
      assert.match(await el('pre').textContent(), /buy.html#ask/)
      await tab('measure')
      const guidePreview = el('img[src*="windows-guide"]')
      await guidePreview.evaluate(img => { img.closest('details').open = true })
      await guidePreview.evaluate(img => img.decode())
      assert((await guidePreview.getAttribute('src')).endsWith(l ? 'windows-guide.en.png' : 'windows-guide.png'))
      await fit()
      await guidePreview.evaluate(img => { img.closest('details').open = false })
      for (const n of ['field-windows', 'field-tools']) {
        const a = el('a[href$="' + n + '.zip"]')
        await a.evaluate((a) => {
          if (a.closest('details')) a.closest('details').open = true
        })
        const zip = await download(p, a)
        assert.equal(zip.slice(0, 2).toString(), 'PK')
        if (n === 'field-tools') assert(zip.includes(Buffer.from(l ? 'figures/report.en.png' : 'figures/report.png')))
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
      await click('#skill summary')
      await el('#skill a[download]').waitFor()
      assert((await state()).help)
      assert.match(await el('pre').textContent(), /Blocked here|我卡在这里/)
      assert.equal((await download(p, el('#skill a[download]'))).slice(0, 2).toString(), 'PK')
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
      await click('#share .case-draft summary')
      assert.match(await el('#share textarea').inputValue(), /24\/30/)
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
      const failedDoc = (await download(p, el('.offline-report'))).toString()
      assert(await el('[data-saved-after="report"]').isVisible())
      const offline = await ctx.newPage()
      offline.on('pageerror', e => errors.push(e.message))
      const requests = []
      offline.on('request', r => requests.push(r.url()))
      await offline.setContent(failedDoc)
      assert.match(await offline.locator('h1').innerText(), /未通过|Failed/)
      await offline.close()
      await first.selectOption('pass')
      assert.equal(await p.locator('[data-saved-after]').count(), 0)
      const report = (await download(p, el('.offline-report'))).toString()
      const visual = await ctx.newPage()
      visual.on('pageerror', e => errors.push(e.message))
      visual.on('request', r => requests.push(r.url()))
      await visual.setContent(report)
      assert.equal(await visual.locator('html').getAttribute('lang'), l ? 'en' : 'zh-CN')
      assert.match(await visual.locator('h1').innerText(), /本次所列检查通过|Recorded checks passed/)
      await visual.locator(l ? '#zh' : '#en').click()
      assert.equal(await visual.locator('html').getAttribute('lang'), l ? 'zh-CN' : 'en')
      assert(await visual.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      assert.deepEqual(requests, [])
      await visual.close()
      assert.match((await download(p, el('.markdown-report'))).toString(), /^# VPS Field Guide/)
      assert.match(report, /本次所列检查通过|Recorded checks passed/)
      await click('.filebar summary')
      const copy = JSON.parse(await download(p, el('.filebar button')))
      const q = await b.newPage({ viewport: { width: 375, height: 812 } })
      await q.goto(root + l + 'plan.html')
      await q.locator('.transfer').setInputFiles(file(copy))
      await q.locator('.stepfocus').waitFor()
      await q.goto(root + l + 'report.html')
      const reportImage = q.locator('img[alt*="' + (l ? 'Sample offline report' : '离线验收报告示例') + '"]')
      await reportImage.scrollIntoViewIfNeeded()
      await reportImage.evaluate(img => img.decode())
      assert.equal(await reportImage.evaluate(img => img.naturalWidth), 1200)
      assert((await reportImage.getAttribute('src')).includes(l ? 'report.en.' : 'report.'))
      await q
        .getByText(/本次所列检查通过|Recorded checks passed/)
        .first()
        .waitFor()
      await q.close()
      await p.goto(root + l + 'buy.html')
      await p.locator('.buy-more > summary').click()
      await el('#compare').waitFor()
      assert.equal((await state()).buy.city, 'Example')
      await p.goto(root + l + 'plan.html?stage=new')
      await el('.stepfocus').waitFor()
      assert.equal((await state()).kind, 'host')
      assert.equal(await p.evaluate(() => JSON.parse(localStorage['vfg.21']).files.length), 2)
      await p.goto(root + l + 'buy.html')
      await p.locator('.buy-more > summary').click()
      await el('#compare').waitFor()
      assert.equal((await state()).buy.city, 'Example')
      await p.goto(root + l + 'measure.html')
      await click('.switch-server')
      assert.equal((await state()).kind, 'host')
      assert.equal(await p.evaluate(() => JSON.parse(localStorage['vfg.21']).files.length), 2)
      assert.equal(new URL(p.url()).pathname.endsWith('/measure.html'), true)
      await p.goto(root + l + 'beginner-walkthrough.html')
      const index = p.locator('.read-index')
      const outline = p.locator('.read-outline')
      const compact = width < 1080
      const chaptersButton = p.locator('button[aria-controls="read-index"]')
      const outlineButton = p.locator('button[aria-controls="read-outline"]')
      await p.locator('.reader-mode:enabled').waitFor()
      await outline.locator('a').first().waitFor({ state: 'attached' })
      assert.equal(await index.isVisible(), !compact)
      assert.equal(await outline.isVisible(), !compact)
      if (compact) {
        await chaptersButton.click()
        assert(await index.isVisible())
        assert(!(await outline.isVisible()))
        await p.keyboard.press('Escape')
        assert(await chaptersButton.evaluate((b) => b === document.activeElement))
      } else {
        const left = await index.boundingBox()
        const body = await p.locator('.read-main').boundingBox()
        const right = await outline.boundingBox()
        assert(left.x + left.width <= body.x && body.x + body.width <= right.x)
      }
      const firstWord = p.locator('a[data-word="vps"]')
      const y = await p.evaluate(() => scrollY)
      await firstWord.focus()
      await p.keyboard.press('Enter')
      await p.locator('.word-popup[open]').waitFor()
      assert.equal(await p.locator('#term-label').innerText(), 'VPS')
      await p.keyboard.press('Escape')
      await p.locator('.word-popup').waitFor({ state: 'hidden' })
      assert.equal(await p.evaluate(() => scrollY), y)
      assert.equal(await p.evaluate(() => document.activeElement.dataset.word), 'vps')
      await p.locator('.reader-mode').click()
      await p.locator('.lesson.night').waitFor()
      assert.equal(await p.locator('.step-depth').count(), 7)
      if (compact) await outlineButton.click()
      assert.equal(await outline.locator('a[href^="#"]').count(), 7)
      await outline.locator('a').nth(1).click()
      await p.waitForFunction(() => {
        const heading = document.querySelector('.read-main .vp-doc > h2:nth-of-type(2)')
        const top =
          heading.getBoundingClientRect().top + parseFloat(getComputedStyle(heading).paddingTop)
        return top >= (innerWidth < 1080 ? 120 : 64) && top < 230
      })
      await p.locator('.step-depth > summary').nth(1).click()
      assert.equal(await p.locator('.step-depth[open]').count(), 1)
      assert.equal(await outline.isVisible(), !compact)
      if (compact) await chaptersButton.click()
      assert(
        await index
          .locator('a[aria-current="page"][href$="/beginner-walkthrough.html"]')
          .isVisible(),
      )
      assert.equal(
        await index.locator('a').count(),
        chapters.flatMap(([, , pages]) => pages).length,
      )
      await index.locator('details:has(a[href$="/faq.html"]) summary').click()
      await index.locator('a[href$="/faq.html"]').click()
      await p.locator('.lesson.night .quick-answer').first().waitFor()
      assert.equal(await p.locator('.quick-answer').count(), 24)
      await outline.locator('a').first().waitFor({ state: 'attached' })
      assert.equal(await index.isVisible(), !compact)
      if (compact) await chaptersButton.click()
      const currentPage = index.locator('a[aria-current="page"][href$="/faq.html"]')
      assert(await currentPage.isVisible())
      assert((await p.locator('.crumbs').innerText()).includes(await currentPage.innerText()))
      if (compact) await outlineButton.click()
      assert.equal(await index.isVisible(), !compact)
      const lastSection = outline.locator('a').last()
      const href = await lastSection.getAttribute('href')
      await lastSection.click()
      await p.waitForFunction(
        (hash) =>
          document
            .querySelector('.read-outline a[aria-current="location"]')
            ?.getAttribute('href') === hash,
        href,
      )
      assert.equal(await currentPage.count(), 1)
      assert.equal(await outline.isVisible(), !compact)
      await fit()
      const hash = await p.locator('.quick-answer h3').nth(8).getAttribute('id')
      await p.goto(root + l + 'faq.html#' + encodeURIComponent(hash))
      await p.locator('.quick-answer[open]').waitFor()
      await p.reload()
      await p.locator('.quick-answer[open]').waitFor()
      assert.equal(await p.locator('.quick-answer[open] h3').getAttribute('id'), hash)
      await p.keyboard.press('Control+k')
      await p.locator('#localsearch-input').fill('SSH')
      await p.locator('.VPLocalSearchBox .result').first().waitFor()
      await p.keyboard.press('Escape')
      if (!compact && l) {
        // Both short final sections can hit the bottom of the viewport.
        await p.goto(root + l + 'community-notes.html')
        for (const offset of [-2, -1, -2]) {
          const section = outline.locator('a').nth(offset)
          await section.click()
          await p.waitForFunction(
            (hash) =>
              document
                .querySelector('.read-outline [aria-current="location"]')
                ?.getAttribute('href') === hash,
            await section.getAttribute('href'),
          )
        }
      }
      if (!live && width < 768) {
        // Keep the previous language on screen after the router has updated the URL.
        await p.route('**/assets/*glossary.md.*.js', async route => {
          await new Promise(resolve => setTimeout(resolve, 450))
          await route.continue()
        })
      }
      await p.goto(root + l + 'unbox.html')
      await p.locator('.reader-mode:enabled').waitFor()
      assert.equal(await p.locator('code .term-mark,pre .term-mark,a .term-mark').count(), 0)
      await p.locator('a[data-word="ssh"]').click()
      await p.locator('.word-popup[open] a').click()
      await p.waitForURL('**/glossary.html#ssh')
      await p.locator('.lex-match #ssh').waitFor()
      await p.waitForFunction(
        () =>
          document.querySelector('.lex-list #ssh').getBoundingClientRect().top >=
          document.querySelector('.lex-search').getBoundingClientRect().bottom,
      )
      if (width < 768) {
        await p.locator('.mobile-lang').click()
        await p.waitForURL(root + (l ? '' : 'en/') + 'glossary.html#ssh')
        await p.locator('.lex-match #ssh').waitFor()
        await p.locator('.mobile-lang').click()
        await p.waitForURL(root + l + 'glossary.html#ssh')
        await p.locator('.mobile-lang[href]').waitFor()
        await p.locator('.lex-match #ssh').waitFor()
        assert.equal(await p.locator('.mobile-lang').innerText(), l ? '中文' : 'EN')
      }
      await fit()
      const search = p.locator('.lex-search input')
      await search.fill(l ? '连不上' : 'timed out')
      assert(await p.locator('.lex-list #timeout').isVisible())
      assert(!(await p.locator('.lex-list #ssh').isVisible()))
      await search.fill('zzzznotfound')
      await p.locator('.lex-empty').waitFor()
      await p.locator('.lex-result button').click()
      assert.equal(await p.locator('.lex-list section:visible').count(), 35)
      await p.locator('.lex-grid nav button').nth(2).click()
      assert(await p.locator('#ssh').isVisible())
      assert(!(await p.locator('#vpn').isVisible()))
      await fit()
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
