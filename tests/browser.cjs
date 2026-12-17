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
    const { start } = await import('../site/start.mjs')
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
              /stage=quick/,
            )
        }
      }
      await pending.close()
      // Every chapter must be readable on first visit without filling in a form.
      // Tool controls stay behind explicit actions. Search is a separate interaction.
      const { pages } = await import('../site/catalog.mjs')
      const reader = await b.newPage({ reducedMotion: 'reduce' })
      for (const l of ['', 'en/']) {
        for (const [slug] of pages) {
          await reader.goto(root + l + slug + '.html')
          await reader.locator('.reader-mode:enabled').first().waitFor({ timeout: 8000 })
          const label = l + slug
          const forward = {
            buy:'measure.html?scope=buy', unbox:'measure.html?scope=host', plan:'first-vps.html',
            'first-vps':'acceptance.html', acceptance:'report.html', report:'week.html',
          }
          if (forward[slug]) {
            const href = await reader.locator('.read-after a').first().getAttribute('href')
            assert(href.endsWith('/' + l + forward[slug]), label + ' -> ' + href)
          }
          assert.equal(await reader.locator('.read-grid .read-title h1').count(), 1, label)
          const current = reader.locator('.read-index [aria-current="page"]')
          assert.equal(await current.count(), 1, label + ' active chapter')
          assert(new URL(await current.getAttribute('href'), root).pathname.endsWith('/' + label + '.html'), label)
          await reader.locator('.read-outline a').first().waitFor({ state:'attached', timeout:5000 })
          const broken = await reader.locator('.read-outline a').evaluateAll(links => links
            .map(a => decodeURIComponent(a.hash.slice(1)))
            .filter(id => !document.getElementById(id)?.closest('.read-main')))
          assert.deepEqual(broken, [], label + ' section links')
          if (slug === 'worksheet') {
            const sheet = reader.locator('.read-main a[download][href*="worksheet."]')
            const response = await reader.request.get(new URL(await sheet.getAttribute('href'),reader.url()).href)
            assert.equal(response.status(),200)
            assert((await response.text()).includes(l ? 'Primary' : '主节点'))
            assert.equal(await reader.locator('.read-main table:visible').count(),0)
          }
          for (const width of [390, 1360]) {
            await reader.setViewportSize({width, height: 844})
            const fields = reader.locator('main, .read-main').locator(
              'input:visible:not([readonly]), select:visible, textarea:visible:not([readonly])',
            )
            const unexpected = await fields.evaluateAll(nodes => nodes.filter(n =>
              !n.closest('[role="search"]')).map(n => n.outerHTML.slice(0, 100)))
            assert.deepEqual(unexpected, [], l + slug + ' visible fields at ' + width)
          }
        }
      }
      await reader.close()
      console.log('PASS bilingual reading paths without unrequested forms')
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
          if (!(await el('.trail').isVisible()))
            await click('.filebar > summary')
          await click('.trail a[href$="/' + id + '.html"]')
          await p.waitForURL('**/' + id + '.html')
          if (id === 'buy') return p.locator('.visit-market').waitFor()
          await el(id === 'assistant' ? '.coach' : '.filebar').waitFor()
        }
      const file = (x) => ({
        name: 'test.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(x)),
      })
      const upload = async (x, re) => {
        if (!(await el('.evidence').isVisible())) await click('#import > summary')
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
      assert.equal(await el('[data-choice=quick]').getAttribute('aria-pressed'), 'true')
      assert.doesNotMatch(await el('.ac-text').innerText(), /我刚买了|I just bought/i)
      await click('[data-choice=new]')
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
      await p.locator('.ip-tool > summary').click()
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
      await p.locator('.monitor-tool > summary').click()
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
      // The help request is built from catalog text only. Do not open an issue or contact GitHub.
      await p.goto(root + l + 'unbox.html?secret=not-public#entry')
      await p.locator('.reader-mode:enabled').waitFor()
      const helper = p.locator('.reader-help')
      const helpTabs = helper.locator('.help-bar button')
      assert.equal(await helper.locator('a, textarea').count(), 0)
      await helpTabs.first().click()
      await helper.locator('.choices button').first().click()
      assert.match(await helper.locator('.answer p').innerText(), /电脑|computer/)
      await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async text => { window.helpText = text } },
      }))
      await helper.locator('.help-actions button').last().click()
      const question = await helper.locator('textarea').inputValue()
      assert(question.includes('/' + l + 'unbox.html') && !question.includes('not-public'))
      await helper.locator('.help-copy').click()
      assert.equal(await p.evaluate(() => window.helpText), question)
      await helpTabs.last().click()
      const issue = helper.locator('a.issue-link')
      assert.equal(await issue.getAttribute('referrerpolicy'), 'no-referrer')
      assert(!decodeURIComponent(await issue.getAttribute('href')).includes('not-public'))
      assert.equal(await helper.locator('textarea').count(), 0)
      await fit()
      await helpTabs.first().click()
      await helper.locator('.choices button').nth(1).click()
      assert.equal(await helper.locator('[role=status]').innerText(), '')
      await helper.locator('.help-copy').click()
      assert.notEqual(await p.evaluate(() => window.helpText), question)
      await fit()
      await p.goto(root + l)
      // A new reader should see both the brand and the real route without starting a probe.
      const brand = p.locator('.VPNavBarTitle img.stamp')
      await brand.evaluate(img => img.decode())
      assert((await brand.boundingBox()).width >= 20)
      assert.match(await brand.getAttribute('src'), /relay-mark\.svg$/)
      for (const rel of ['icon','apple-touch-icon']) {
        const icons = await p.locator('head link[rel="'+rel+'"]').evaluateAll(list => list.map(i=>i.href))
        assert(icons.length)
        for (const icon of icons) assert((await ctx.request.get(icon)).ok())
      }
      await p.locator('.relay-art img').evaluate(img => img.decode())
      const heroBounds = await p.locator('.relay-art').boundingBox()
      const lidX = heroBounds.x + 330 / 900 * heroBounds.width
      const titleRight = await p.locator('.b-copy h1').evaluate(h => {
        const range = new Range()
        range.selectNodeContents(h)
        return Math.max(...Array.from(range.getClientRects(), r => r.right))
      })
      assert(titleRight < lidX, 'Hero title collides with illustration')
      assert.equal(await p.locator('.route-list .route-icon').count(),5)
      const homeSteps = p.locator('.route-list a')
      assert.equal(await homeSteps.count(), 5)
      for (const [i,step] of start.entries()) {
        assert((await homeSteps.nth(i).locator('strong').innerText()).startsWith(step.title[+!!l]))
        assert((await homeSteps.nth(i).getAttribute('href')).endsWith('beginner-walkthrough.html#'+step.id))
      }
      assert.match(
        await p.locator('.b-copy a.primary').getAttribute('href'),
        /assistant.html\?stage=quick$/,
      )
      await homeSteps.nth(1).click()
      await p.waitForURL('**/beginner-walkthrough.html#access')
      await p.locator('.read-outline a[aria-current="location"][href="#access"]').waitFor({ state: 'attached' })
      const articleLinks = await p.locator('.read-main .vp-doc>p a').evaluateAll(links=>links.map(a=>a.href))
      assert(articleLinks.some(x=>x.endsWith('measure.html?scope=buy')))
      assert(articleLinks.some(x=>x.endsWith('measure.html?scope=host')))
      await p.goto(root + l)
      const hero = await p.locator('.instrument').innerText()
      assert.equal(await p.locator('.instrument button').count(),0)
      for (const id of ['buy','new','peak','fix']) {
        await p.locator('#tab-'+id).click()
        assert.equal(await p.locator('.scene-panel:visible').count(),1)
        assert.equal(await p.locator('#questions-'+id+'>a:visible').count(),4)
        assert.equal(await p.locator('.instrument').innerText(),hero)
        assert.equal(await homeSteps.count(),5)
        await fit()
      }
      assert.match(await p.locator('#questions-fix>a').first().getAttribute('href'),/one-timeout.html$/)
      await p.locator('#questions-fix>a').last().click()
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
      await p.locator('#tab-buy').click()
      await p.locator('#questions-buy>a').first().click()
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
      const readOnly = '.read-main input, .read-main select, .read-main textarea:not([readonly])'
      const beforeReading = await p.evaluate(() => localStorage.getItem('vfg.21'))
      assert.equal(await p.locator(readOnly).count(), 0)
      const example = p.locator('.read-main table').first()
      assert.equal(await example.locator('tbody tr').count(), 2)
      assert(await example.evaluate(t => t.scrollWidth <= t.clientWidth + 1 && t.offsetHeight < 225))
      assert.match(await example.innerText(), /\$70[\s\S]*\$60/)
      await p.locator('#ask > summary').click()
      await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
        configurable: true, value: { writeText: async value => { window.supportText = value } },
      }))
      await p.locator('.copy-ask').click()
      assert.match(await p.evaluate(() => window.supportText), /退款|refund/i)
      assert.equal(await p.evaluate(() => localStorage.getItem('vfg.21')), beforeReading)
      await fit()
      await p.locator('.quote-help a').click()
      await el('[data-choice=buy][aria-pressed=true]').waitFor()
      assert.match(await el('pre').textContent(), /两年总价|two-year totals/)
      await tab('buy')
      await p.locator('.buy-review a[href*="scope=buy"]').click()
      await el('.switch-server').waitFor()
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
      await tab('assistant')
      await click('.ac-resume')
      await el('select[data-step]').selectOption('1')
      assert.match(await el('pre').textContent(), /buy.html#ask/)
      await tab('plan')
      await el('.start-task button').waitFor()
      assert((await el('.start-task button').boundingBox()).y < 800)
      await click('.preferences > summary')
      await click('.advanced > summary')
      await el('select[name=address]').selectOption('public')
      await el('input[value=multi]').check()
      await click('.confirm-route')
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
        if (!(await el('.checkline select').isVisible())) await click('#checks > summary')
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
      assert.match(await el('.check-count').innerText(), /失败 1|Failed 1/)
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
      await p.locator('.visit-market').waitFor()
      assert.equal(await p.locator(readOnly).count(), 0)
      await p.goto(root + l + 'plan.html?stage=new')
      await el('.stepfocus').waitFor()
      assert.equal((await state()).kind, 'host')
      assert.equal(await p.evaluate(() => JSON.parse(localStorage['vfg.21']).files.length), 2)
      const verified = await state()
      assert.ok(Object.values(verified.status).includes('pass'))
      await click('.edit-route')
      await el('input[name=device][value=android]').check()
      assert.deepEqual(await state(), verified)
      await click('.cancel-route')
      await el('.stepfocus').waitFor()
      assert.deepEqual(await state(), verified)
      await p.goto(root + l + 'measure.html?scope=buy')
      await el('.switch-server').waitFor()
      assert.equal((await state()).data.scope, 'buy')
      await click('.switch-server')
      assert.equal((await state()).kind, 'host')
      assert.equal(await p.evaluate(() => JSON.parse(localStorage['vfg.21']).files.length), 2)
      assert.equal(new URL(p.url()).pathname.endsWith('/measure.html'), true)
      await p.locator('.probe-choice a').click()
      await p.locator('details#other-system[open]').waitFor()
      await p.locator('.guide a[href$="measure.html?scope=buy"]').click()
      await el('.switch-server').waitFor()
      assert.equal(new URL(p.url()).searchParams.get('scope'), 'buy')
      await p.reload()
      await click('.switch-server')
      assert.equal(new URL(p.url()).searchParams.get('scope'), 'host')
      assert.equal((await state()).kind, 'host')
      await p.goto(root + l + 'beginner-walkthrough.html')
      const index = p.locator('.read-index')
      const outline = p.locator('.read-outline')
      const compact = width < 1080
      const chaptersButton = p.locator('button[aria-controls="read-index"]')
      const outlineButton = p.locator('button[aria-controls="read-outline"]')
      await p.locator('.reader-mode:enabled').waitFor()
      const steps = outline.locator('a')
      await steps.first().waitFor({ state: 'attached' })
      assert.equal(await index.locator('a[href^="#"]').count(),0)
      assert.equal(await steps.count(), 5)
      assert.equal(await index.isVisible(), !compact)
      assert.equal(await outline.isVisible(), !compact)
      for(const [i,step] of start.entries()){
        const h2=p.locator('.read-main .vp-doc > h2').nth(i)
        assert.equal(await h2.getAttribute('id'), step.id)
        assert((await h2.textContent()).includes((i+1)+'. '+step.title[+!!l]))
        assert.equal(await steps.nth(i).getAttribute('href'),'#'+step.id)
      }
      if (compact) {
        await chaptersButton.click()
        assert(await index.isVisible())
        assert(!(await outline.isVisible()))
        await p.keyboard.press('Escape')
        assert(await chaptersButton.evaluate((b) => b === document.activeElement))
      } else {
        const left = await index.boundingBox()
        const body = await p.locator('.read-main').boundingBox()
        assert(left.x + left.width <= body.x)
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
      assert.equal(await p.locator('.step-depth:not(.extra-depth)').count(), 5)
      assert.equal(await p.locator('.extra-depth').count(), 3)
      assert.equal(await p.locator('.read-main .vp-doc > h2').count(), 5)
      if (compact) await outlineButton.click()
      await steps.nth(1).click()
      await p.waitForFunction(() => {
        const heading = document.querySelector('.read-main .vp-doc > h2:nth-of-type(2)')
        const top =
          heading.getBoundingClientRect().top + parseFloat(getComputedStyle(heading).paddingTop)
        return top >= (innerWidth < 1080 ? 110 : 30) && top < 230
      })
      await p.locator('.step-depth > summary').nth(1).click()
      assert.equal(await p.locator('.step-depth[open]').count(), 1)
      // The plan comparison in step 1 is a table in both languages. Step 3
      // also includes a table in Chinese, with prose in the English guide.
      for (const step of [0, 2]) {
        const detail = p.locator('.step-depth').nth(step)
        await detail.locator('summary').click()
        await detail.locator('p').first().waitFor()
        if (step === 0 || !l) {
          const cell = detail.locator('td[data-label]').first()
          await cell.waitFor()
          assert.equal(await cell.evaluate(x=>getComputedStyle(x).display), width <= 680 ? 'block' : 'table-cell')
        }
        await detail.locator('summary').click()
      }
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
      const answerTargets = await p.locator('.quick-answer').evaluateAll(list =>
        list.map(el => [...el.querySelectorAll('a')].find(a=>a.textContent.includes('→'))?.href))
      assert(answerTargets[4]?.endsWith('/unbox.html'))
      assert(answerTargets[8]?.endsWith('/hysteria-timeout.html'))
      assert(answerTargets[15]?.endsWith('/ip-check.html'))
      await outline.locator('a').first().waitFor({ state: 'attached' })
      assert.equal(await index.isVisible(), !compact)
      if (compact) await chaptersButton.click()
      const currentPage = index.locator('a[aria-current="page"][href$="/faq.html"]')
      assert(await currentPage.isVisible())
      assert.equal((await p.locator('.crumbs').innerText()).trim(), l ? 'Troubleshooting' : '故障排查')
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
      // A search also matches the definition text. Only matching categories belong in the outline.
      const groups = await p.locator('.lex-list h2:visible').evaluateAll(nodes => nodes.map(n => '#' + n.id))
      assert(groups.length > 0 && groups.length < 4)
      assert.deepEqual(await p.locator('.read-outline a').evaluateAll(links => links.map(a => a.hash)), groups)
      await search.fill('zzzznotfound')
      await p.locator('.lex-empty').waitFor()
      await p.locator('.lex-result button').click()
      assert.equal(await p.locator('.lex-list section:visible').count(), 35)
      assert.equal(await p.locator('.read-outline a').count(), 4)
      if (compact) await p.locator('button[aria-controls="read-outline"]').click()
      await p.locator('.read-outline a[href="#terms-checks"]').click()
      await p.waitForFunction(() => {
        const heading = document.querySelector('#terms-checks').getBoundingClientRect()
        const search = document.querySelector('.lex-search').getBoundingClientRect()
        return heading.top >= search.bottom && heading.top < innerHeight
      })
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
