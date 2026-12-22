import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const server = await preview({ preview: { host: '127.0.0.1', port: 4195, open: false } })
let browser
try {
  browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: process.platform === 'win32' ? 'msedge' : 'chrome' },
  )
  for (const width of [375, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 375 ? 798 : 732 },
      hasTouch: width === 375,
      isMobile: width === 375,
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(10000)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('response', (res) => {
      if (!res.ok() && res.status() >= 400) errors.push(res.url())
    })
    await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
    assert(await page.locator('.hero-art').evaluate((el) => el.naturalWidth > 0))
    assert(
      await page
        .locator('.intro a')
        .evaluate(
          (el) =>
            el.getBoundingClientRect().bottom <
            document.querySelector('.social-dock').getBoundingClientRect().top,
        ),
    )
    const button = (name) => page.getByRole('button', { name, exact: true })
    const go = (name) => page.locator('nav a[aria-label="' + name + '"]').click()
    const fits = async () => {
      const bounds = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        scroll: document.documentElement.scrollHeight - innerHeight,
        nav: document.querySelector('nav').getBoundingClientRect().bottom - innerHeight,
      }))
      assert(
        bounds.overflow <= 1 && bounds.nav <= 1 && (width < 981 || bounds.scroll <= 1),
        JSON.stringify(bounds),
      )
    }
    await fits()
    assert.equal(await page.locator('.curtain').count(), 0)
    await button('Color theme').click()
    assert.equal(await page.locator('.colors button').count(), 6)
    assert(
      await page
        .locator('.colors button')
        .evaluateAll((items) => items.every((item) => item.clientWidth > 100)),
    )
    await button('Rose').click()
    await page.keyboard.press('Escape')
    await button('Dark mode').click()
    await page.reload({ waitUntil: 'networkidle' })
    assert.equal(await page.locator('html').getAttribute('data-accent'), 'Rose')
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'night')
    await button('Next project').click()
    await page.locator('.feature-link').click()
    assert.equal(await page.locator('.story h2').textContent(), 'Zalen')
    await page.locator('summary').click()
    await page.locator('.list a').first().click()
    await page.waitForURL('**#projects/kestrel')
    assert.equal(await page.locator('.story details').evaluate((el) => el.open), false)
    assert.equal(await page.locator('.work .row').count(), 6)
    for (const name of ['CoderNautics', 'CardClaw']) {
      await page.locator('.list').getByText(name, { exact: true }).click()
      await page.getByRole('heading', { name, exact: true }).waitFor()
      await page.locator('summary').click()
      await fits()
    }
    await go('About me')
    const founder = 'Founder Of Code Brawlers Community'
    await page.getByRole('heading', { name: founder, exact: true }).waitFor()
    assert((await page.locator('.about .column').innerText()).includes(founder))
    assert((await page.locator('meta[name="description"]').getAttribute('content')).includes(founder))
    await fits()
    await button('Enlarge portrait of Aryan Kaul').click()
    assert(await page.locator('.lightbox img').evaluate((el) => el.naturalWidth > 0))
    await button('Close portrait').click()
    await button('Research').click()
    assert.equal(
      await page.locator('.doi').getAttribute('href'),
      'https://doi.org/10.1109/CE2CT68422.2026.11756118',
    )
    await page.getByText('Publication in progress').waitFor()
    await fits()
    await button('Credentials').click()
    assert.equal(await page.locator('.entries a[href*="learn.microsoft.com"]').count(), 2)
    await go('Tech stack')
    await button('Containers & delivery').click()
    await page.getByText('Kubernetes').waitFor()
    assert(
      await page
        .locator('.lab .tags li')
        .evaluateAll((items) => items.every((li) => li.querySelector('img,svg'))),
    )
    for (const [label, kind] of [
      ['Code Brawlers', 'links'],
      ['Contact', 'at'],
    ]) {
      await go(label)
      const canvas = page.locator('.sculpture[data-kind="' + kind + '"] canvas')
      await canvas.waitFor()
      assert((await canvas.boundingBox()).height > 140)
      if (width === 375 && (await canvas.getAttribute('tabindex')) === '0') {
        const screen = await page.context().newCDPSession(page)
        const box = await canvas.boundingBox()
        const before = await canvas.screenshot()
        for (const offset of [0, 12, 36, 60]) {
          await screen.send('Input.dispatchTouchEvent', {
            type: offset ? 'touchMove' : 'touchStart',
            touchPoints: [{ x: box.x + box.width / 2 + offset, y: box.y + box.height / 2 }],
          })
        }
        await screen.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        await screen.detach()
        assert(!before.equals(await canvas.screenshot()), label + ' must turn on swipe with auto motion off')
      }
      if (label === 'Code Brawlers')
        assert.equal(await page.locator('.club a').getAttribute('href'), 'https://discord.gg/7rk8Rhe9wE')
      await fits()
    }
    assert.equal(await page.locator('.address a').getAttribute('href'), 'mailto:work.aryankaul@gmail.com')
    await go('Home')
    await button('Play music').click()
    await button('Pause music').waitFor()
    await button('Next track').click()
    await page.waitForFunction(() => document.querySelector('audio').currentTime > 0.05)
    await button('Pause music').click()
    assert.deepEqual(errors, [])
    console.log('Checked portfolio at ' + width + 'px')
    await page.close()
  }
} finally {
  await browser?.close()
  server.httpServer.close()
}
