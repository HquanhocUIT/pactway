import { goal, check } from '@pactway/protocol'
import { discover, exchange } from '@pactway/adapter'
export async function plan(
  g,
  urls,
  permission,
  log,
  transport = { discover, exchange },
) {
  goal(g)
  check(
    urls.length <= 4 &&
      new Set(urls.map((url) => new URL(url).origin)).size === urls.length,
    'Choose up to four distinct peers.',
  )
  const start = performance.now()
  async function parallel(items, work) {
    return (
      await Promise.all(
        items.map(async (item) => {
          try {
            return await work(item)
          } catch (e) {
            log('Peer unavailable', { url: item.url || item, error: e.message })
            return null
          }
        }),
      )
    ).filter(Boolean)
  }
  const peers = await parallel(urls, async (url) => {
    const t = performance.now(),
      peer = await transport.discover(url, permission)
    log(
      peer.brand + ' · ' + peer.rules.role,
      { url, entry: peer.entry, rules: peer.rules },
      performance.now() - t,
    )
    return peer
  })
  const cards = []
  async function round(tier) {
    const offers = await parallel(peers, async (peer) => {
      check(performance.now() - start < 24000, 'Execution limit reached')
      const request = {
        type: tier === 'standard' ? 'propose' : 'counter',
        id: crypto.randomUUID(),
        goal: g,
        tier,
      }
      const t = performance.now(),
        reply = await transport.exchange(peer, request)
      log(
        peer.brand +
          ' · ' +
          (reply.type === 'reject'
            ? 'declined (' + reply.reason + ')'
            : tier + ' $' + reply.price),
        { origin: peer.origin, request, reply },
        performance.now() - t,
      )
      if (reply.type === 'accept') return { peer, price: reply.price, request }
    })
    for (const venue of offers.filter((o) => o.peer.rules.role === 'venue')) {
      for (const food of offers.filter(
        (o) => o.peer.rules.role === 'catering',
      )) {
        const total = venue.price + food.price
        cards.push({
          goal: g,
          offers: [venue, food],
          total,
          eligible: total <= g.budget,
          tier,
        })
      }
    }
  }
  await round('standard')
  if (cards.length && !cards.some((c) => c.eligible)) {
    log('Over budget · request basic packages', {
      budget: g.budget,
      minimum: Math.min(...cards.map((c) => c.total)),
    })
    await round('basic')
  }
  cards.sort((a, b) => a.total - b.total)
  const winner = cards.find((c) => c.eligible)
  for (const c of cards)
    log(
      c.offers[0].peer.brand +
        ' · ' +
        (c === winner
          ? 'selected'
          : c.eligible
            ? 'higher cost'
            : 'over budget'),
      { tier: c.tier, total: c.total, budget: g.budget },
    )
  return { peers, cards, winner }
}
