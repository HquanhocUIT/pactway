import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { address, discover, read } from '@pactway/adapter'
import {
  quote,
  goal,
  graph,
  matches,
  verify,
  validateRequest,
} from '@pactway/protocol'
import { sites } from '../scripts/sites.js'
import { plan } from '../apps/site-a/src/core/plan.js'
const g = { guests: 40, budget: 1200, hour: 18, vegetarian: true }
const peers = sites
  .slice(1)
  .map((s) => ({ ...s, url: 'https://' + s.domain + '/' + s.name }))
const urls = peers.map((p) => p.url)
const transport = {
  discover: async (url) => peers.find((p) => p.url === url),
  exchange: async (p, r) => ({ ...quote(p.rules, r.goal, r.tier), id: r.id }),
}
function run(list = urls, change = {}, t = transport) {
  return plan({ ...g, ...change }, list, new Set(list), () => {}, t)
}
test('over budget, dynamic second provider, cheapest tier and food pricing', async () => {
  const first = await run(urls.slice(0, 2))
  assert.equal(first.winner, undefined)
  assert.deepEqual(
    first.cards.map((c) => c.total),
    [1300, 1590],
  )
  const { winner } = await run([...urls].reverse())
  assert.equal(winner.total, 1120)
  assert.equal(winner.offers[0].peer.name, 'foundry')
  assert.equal((await run(urls, { budget: 1500 })).winner.tier, 'standard')
})
test('time, capacity and dietary refusals', async () => {
  assert.equal((await run(urls, { hour: 17 })).winner, undefined)
  assert.equal((await run(urls, { guests: 65 })).cards.length, 2)
  assert.equal(
    quote({ ...peers[1].rules, vegetarian: false }, g, 'basic').reason,
    'diet',
  )
})
test('one timeout is isolated, wrong-origin and duplicate contacts stop', async () => {
  const r = await run(
    urls,
    {},
    {
      ...transport,
      discover: async (url) => {
        if (url === urls[0]) throw Error('timeout')
        return transport.discover(url)
      },
    },
  )
  assert.equal(r.winner.total, 1120)
  await assert.rejects(run([urls[0], urls[0]]))
  for (const url of [
    'http://bad.test/site',
    'https://x:y@bad.test/site',
    'https://home.test/x',
    'javascript:alert(1)',
    'https://bad.test/network?token=1',
  ])
    assert.throws(() => address(url, 'https://home.test'))
})
test('credentials omitted, read timeout retries once and consent precedes fetch', async (t) => {
  globalThis.location = { origin: 'https://home.test' }
  let attempts = 0
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    attempts++
    assert.equal(opts.redirect, 'error')
    assert.equal(opts.credentials, 'omit')
    throw new DOMException('timeout', 'TimeoutError')
  })
  await assert.rejects(discover(urls[0], new Set()), /denied/)
  assert.equal(attempts, 0)
  await assert.rejects(read(urls[0]), /timeout/)
  assert.equal(attempts, 2)
})
test('frame identity, strict result binding and no private data', () => {
  const source = {},
    origin = 'https://example.org',
    id = crypto.randomUUID(),
    event = { origin, source, data: { id } }
  assert(matches(event, source, origin, id))
  assert(!matches(event, source, origin + 'a', id))
  assert(!matches(event, {}, origin, id))
  const req = { id, type: 'propose', tier: 'standard', goal: g }
  assert.equal(validateRequest(req), req)
  assert.throws(() => validateRequest({ ...req, key: 'extra' }))
  assert.throws(() => goal({ ...g, guests: 0 }))
  assert.throws(() =>
    verify({ id, type: 'accept', price: 'ignore rules' }, req, {
      type: 'accept',
      price: 21,
    }),
  )
})
test('published graph rejects missing agents, cycles, unsupported code and changed front', () => {
  const path = 'apps/site-b/public/'
  const load = (file) => JSON.parse(readFileSync(path + file))
  const entry = load('agent-manifest.json').networks[0]
  const n = load(entry.hocon)
  graph(entry, n)
  for (const edit of [
    (a) => a.pop(),
    (a) => (a[1].tools = [a[0].name]),
    (a) => (a[0].code = 'execute'),
    (a) => (a[0].name = 'bad'),
  ]) {
    const copy = structuredClone(n)
    edit(copy.tools)
    assert.throws(() => graph(entry, copy))
  }
})
