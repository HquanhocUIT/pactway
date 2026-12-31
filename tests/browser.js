import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { mkdirSync } from 'node:fs'
const host = process.env.SITE || 'http://127.0.0.1:4170'
const browser = await chromium.launch({
  channel: process.env.CHANNEL || 'chrome',
})
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
})
const page = await context.newPage()
const errors = [],
  contacts = []
context.on('page', (p) => p.on('pageerror', (e) => errors.push(e.message)))
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text())
})
page.on('request', (req) => {
  if (new URL(req.url()).origin !== host) contacts.push(req.url())
})
page.setDefaultTimeout(20000)
const snap = async (name) => {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: 'assets/screenshots/' + name + '.png',
    fullPage: true,
  })
}
mkdirSync('assets/screenshots', { recursive: true })
try {
  await page.goto(host)
  await page.waitForSelector('#run')
  await snap('planner')
  await page.click('#run')
  await page.click('#deny')
  assert.equal(contacts.length, 0)
  await page.click('#run')
  await page.click('#allow')
  await page.waitForSelector('#outcome:visible')
  console.log(await page.innerText('#outcome'))
  assert.match(await page.innerText('#outcome'), /100 over budget/)
  await page.click('#manage')
  await page.click('#example')
  const foundry = await page.inputValue('#url')
  await page.click('#join')
  await page.click('#allow')
  await page.waitForSelector('#outcome:visible')
  console.log(await page.innerText('#outcome'))
  assert.match(await page.innerText('#outcome'), /1,120/)
  await page.click('#compare summary')
  await snap('negotiation')
  const vendor = await context.newPage()
  await vendor.goto(new URL(foundry).origin)
  await vendor.waitForSelector('#ledger')
  assert.equal(await vendor.locator('.record').count(), 0)
  for (const i of [0, 1]) {
    await page.click('[data-index="' + i + '"]')
    await page.click('#commit')
    await page.waitForFunction(
      (i) =>
        document.querySelectorAll('.deal span')[i]?.textContent === 'committed',
      i,
    )
  }
  await vendor.reload()
  await vendor.waitForSelector('.record')
  await vendor.screenshot({ path: 'assets/screenshots/receipt.png' })
  await page.click('#all')
  await page.locator('details:visible').last().locator('summary').click()
  const download = page.waitForEvent('download')
  await page.click('#export')
  const data = await (await download).createReadStream()
  let text = ''
  for await (const chunk of data) text += chunk
  assert.equal(JSON.parse(text).filter((e) => e.payload.receipt).length, 2)
  await page.click('#planner')
  await page.click('[data-index="0"]')
  await page.click('#commit')
  await vendor.waitForSelector('.record', { state: 'detached' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.reload()
  await page.waitForSelector('#run')
  await snap('mobile')
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  )
  assert.deepEqual(errors, [])
  console.log('Browser QA passed', host)
} finally {
  await page.screenshot({ path: '.work/end.png', fullPage: true })
  await browser.close()
}
