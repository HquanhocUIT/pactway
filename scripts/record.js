import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
const b = await chromium.launch({ channel: 'chrome' })
const viewport = { width: 1440, height: 810 }
mkdirSync('.work/clips', { recursive: true })
const ctx = await b.newContext({
  viewport,
  recordVideo: { dir: '.work/clips', size: viewport },
})
await ctx.addInitScript(() => {
  if (top !== window) return
  let cursor
  addEventListener('mousemove', (e) => {
    if (!cursor) {
      cursor = document.createElement('div')
      cursor.style.cssText =
        'position:fixed;z-index:2147483647;pointer-events:none;width:25px;height:25px;background:#f7ca4f66;border:2px solid #b47912;border-radius:100%;transform:translate(-50%,-50%)'
    }
    const parent = document.querySelector('dialog[open]') || document.body
    if (cursor.parentElement !== parent) parent.append(cursor)
    cursor.style.left = e.clientX + 'px'
    cursor.style.top = e.clientY + 'px'
  })
  addEventListener('mousedown', () =>
    cursor?.animate([{ scale: '0.65' }, { scale: '1.6' }, { scale: '1' }], {
      duration: 380,
    }),
  )
})
const p = await ctx.newPage(),
  start = Date.now(),
  cuts = []
const wait = (t) => p.waitForTimeout(t * 1000)
const mark = (t) => {
  cuts.push([(Date.now() - start) / 1000, t])
  console.log(cuts.at(-1))
}
async function move(sel, click = true) {
  const elem = p.locator(sel).first()
  await elem.waitFor()
  const box = await elem.boundingBox()
  await p.mouse.move(box.x + box.width * 0.54, box.y + box.height * 0.56, {
    steps: 22,
  })
  await wait(0.28)
  if (click) {
    await elem.click()
    await wait(0.36)
  }
}
async function scroll(y) {
  await p.evaluate((y) => scrollTo({ top: y, behavior: 'smooth' }), y)
  await wait(0.85)
}
try {
  await p.goto('https://pactway.vercel.app')
  await p.waitForSelector('#run')
  await p.evaluate(() => document.fonts.ready)
  await wait(0.55)
  mark(0)
  await wait(1.4)
  await move('#goal', false)
  await wait(2)
  await move('#budget', false)
  await wait(1.5)
  await move('#run')
  mark(9.1)
  await wait(2.1)
  await move('#allow')
  mark(12.5)
  await p.waitForSelector('#alternative')
  await wait(0.4)
  mark(17.5)
  await scroll(420)
  await move('#compare summary')
  await wait(1.3)
  await move('#compare .line em', false)
  await wait(2.3)
  mark(26.5)
  await move('#alternative')
  await wait(0.7)
  await move('#url')
  await p.fill('#url', 'https://pactway-foundry.onrender.com/foundry')
  await wait(1.65)
  await move('#join')
  await wait(1.6)
  await move('#allow')
  mark(34.2)
  await scroll(80)
  await p.waitForSelector('.deal')
  await wait(0.6)
  mark(39)
  await scroll(482)
  await move('#compare summary')
  await wait(1.6)
  await move('#outcome strong', false)
  await wait(1)
  await move('.explain', false)
  await wait(1.4)
  mark(46.4)
  await scroll(825)
  await move('#all')
  const d = p
    .locator('#entries details')
    .filter({ hasText: 'Atrium Hall · over budget' })
    .last()
  await d.locator('summary').click()
  await d.evaluate((e) => e.scrollIntoView({ block: 'center' }))
  await wait(2.7)
  await scroll(0)
  await move('#planner')
  await scroll(500)
  mark(52)
  for (let i = 0; i < 2; i++) {
    await move('[data-index="' + i + '"]')
    await wait(i ? 0.7 : 1.4)
    await move('#commit')
    await p.waitForFunction(
      (i) =>
        document.querySelectorAll('.deal span')[i].textContent === 'committed',
      i,
    )
    await wait(0.6)
    mark(i === 0 ? 55.7 : 58.9)
  }
  await move('.deal a', false)
  await p.goto('https://pactway-foundry.onrender.com/')
  await p.waitForSelector('.record')
  await wait(0.25)
  mark(59.6)
  await move('.record b', false)
  await wait(3.8)
  mark(65.8)
  await wait(0.6)
} finally {
  const video = p.video()
  await ctx.close()
  await b.close()
  writeFileSync(
    '.work/cuts.json',
    JSON.stringify({ cuts, video: await video.path() }),
  )
}
