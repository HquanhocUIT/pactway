import { chromium } from 'playwright'
import assert from 'node:assert/strict'
let b = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
try {
  let p = await b.newPage()
  let unauthorized = [],
    calls = 0
  p.on('request', (r) => {
    if (
      !r.url().startsWith('https://api.openai.com/') &&
      JSON.stringify([r.url(), r.headers(), r.postData()]).includes(
        'standin-pactway',
      )
    )
      unauthorized.push(r.url())
  })
  await p.route('https://api.openai.com/**', async (route) => {
    calls++
    const chunk = {
      id: 'demo',
      object: 'chat.completion.chunk',
      model: 'gpt-4o-mini',
      created: 1000,
      choices: [
        {
          index: 0,
          delta: { role: 'assistant', content: 'Browser validation done.' },
          finish_reason: 'stop',
        },
      ],
    }
    await route.fulfill({
      contentType: 'text/event-stream',
      body: 'data: ' + JSON.stringify(chunk) + '\n\ndata: [DONE]\n\n',
    })
  })
  await p.goto(process.env.SITE || 'http://127.0.0.1:4170')
  await p.click('#ai')
  await p.fill('#key', 'sk-standin-pactway')
  await p.click('#save')
  await p.fill('#ask', 'Hello')
  await p.click('#send')
  await p.waitForFunction(
    () =>
      document
        .querySelector('#messages')
        .textContent.includes('Browser validation done.'),
    null,
    { timeout: 10000 },
  )
  await p.click('#assistant .close')
  await p.selectOption('#hour', '21')
  await p.click('#run')
  await p.click('#allow')
  await p.waitForSelector('#alternative')
  console.log(await p.innerText('#outcome'))
  assert.match(await p.innerText('#outcome'), /No compatible pair/)
  await p.click('#alternative')
  await p.click('#example')
  await p.click('#join')
  await p.click('#allow')
  await p.waitForSelector('.deal')
  console.log(await p.innerText('#outcome'))
  assert.match(await p.innerText('#outcome'), /1,120/)
  assert.equal(calls, 1)
  assert.equal(unauthorized.length, 0)
  console.log('Schedule fallback and router isolation passed.')
} finally {
  await b.close()
}
