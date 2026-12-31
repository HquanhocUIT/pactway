import {
  check,
  invoke,
  tariff,
  quote,
  validateRequest,
  verify,
  matches,
} from '@pactway/protocol'
export function address(raw, home = location.origin) {
  const url = new URL(raw)
  check(
    url.origin !== home &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      (url.protocol === 'https:' ||
        (url.protocol === 'http:' &&
          ['127.0.0.1', 'localhost'].includes(url.hostname) &&
          new URL(home).protocol === 'http:')) &&
      /^\/([a-z0-9_-]+\/)*[a-z0-9_-]+$/i.test(url.pathname),
    'Use a separate HTTPS origin and an exact network name.',
  )
  return url
}
export async function read(url) {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, {
        mode: 'cors',
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.timeout(4000),
        referrerPolicy: 'no-referrer',
      })
      check(
        r.ok && r.headers.get('content-type')?.includes('application/json'),
        'Public JSON unavailable',
      )
      const reader = r.body.getReader(),
        decoder = new TextDecoder()
      let s = ''
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        s += decoder.decode(value, { stream: true })
        if (s.length > 65536) {
          await reader.cancel()
          throw Error('Network too large')
        }
      }
      return JSON.parse(s + decoder.decode())
    } catch (e) {
      if (i || !['TypeError', 'TimeoutError'].includes(e.name)) throw e
    }
  }
}
export async function discover(raw, authorized) {
  const url = address(raw),
    origin = url.origin
  check(authorized.has(url.href), 'Contact denied')
  const manifest = await read(new URL('agent-manifest.json', url))
  const name = url.pathname.split('/').pop()
  const entries = manifest.networks?.filter((e) => e.name === name)
  check(
    entries?.length === 1 && typeof entries[0].hocon === 'string',
    'Exact network missing',
  )
  const entry = entries[0],
    path = new URL(entry.hocon, url)
  check(
    path.origin === origin &&
      !path.username &&
      !path.password &&
      !path.search &&
      !path.hash &&
      path.pathname.endsWith('.json') &&
      !entry.bundle &&
      !manifest.bundle &&
      !manifest.coded_tools &&
      !entry.coded_tools,
    'Unsafe artifact',
  )
  const network = await read(path)
  const rules = invoke(network, entry, tariff)
  check(
    typeof manifest.brand === 'string' &&
      /^[a-zA-Z0-9 .-]{1,32}$/.test(manifest.brand) &&
      entry.tags?.includes(rules.role),
    'Unsupported capability',
  )
  return { origin, url: url.href, brand: manifest.brand, entry, network, rules }
}
export function exchange(peer, request, owners) {
  validateRequest(request)
  const write = ['commit', 'rollback'].includes(request.type)
  const url = address(peer.url)
  check(
    url.origin === peer.origin && (!write || owners.has(url.origin)),
    'Write origin not registered',
  )
  const expected = write
    ? {
        type: request.type === 'commit' ? 'committed' : 'cancelled',
        price: request.price,
      }
    : invoke(peer.network, peer.entry, (t) =>
        quote(t, request.goal, request.tier),
      )
  return new Promise((resolve, reject) => {
    let frame,
      target,
      sent = false
    const src = new URL('bridge.html', url)
    src.hash = request.id
    const finish = (err, value) => {
      clearTimeout(timer)
      window.removeEventListener('message', receive)
      frame?.remove()
      if (write && target) target.close()
      if (err)
        reject(
          Error(
            write && sent
              ? 'Unknown outcome. Check the destination before continuing.'
              : err,
          ),
        )
      else resolve(value)
    }
    const timer = setTimeout(() => finish('Peer timed out'), 8000)
    function receive(e) {
      if (!matches(e, target, url.origin, request.id)) return
      if (e.data.type === 'ready' && !sent) {
        sent = true
        target.postMessage(request, url.origin)
        return
      }
      if (!sent) return
      try {
        finish(null, verify(e.data, request, expected))
      } catch (err) {
        finish(err.message)
      }
    }
    window.addEventListener('message', receive)
    if (write) {
      target = window.open(src, '_blank', 'popup,width=620,height=520')
      if (!target) finish('Allow pop-ups and try again.')
    } else {
      frame = document.createElement('iframe')
      frame.hidden = true
      frame.sandbox = 'allow-scripts allow-same-origin'
      frame.referrerPolicy = 'no-referrer'
      frame.src = src
      document.body.append(frame)
      target = frame.contentWindow
    }
  })
}
