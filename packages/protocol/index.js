export function check(ok, message = 'Invalid message') {
  if (!ok) throw new Error(message)
}
export function exact(obj, keys) {
  return (
    obj &&
    typeof obj === 'object' &&
    !Array.isArray(obj) &&
    Object.keys(obj).length === keys.length &&
    keys.every((k) => Object.hasOwn(obj, k))
  )
}
const int = (n, max) => Number.isInteger(n) && n > 0 && n <= max
export function goal(g) {
  check(
    exact(g, ['guests', 'budget', 'hour', 'vegetarian']) &&
      int(g.guests, 300) &&
      int(g.budget, 50000) &&
      int(g.hour, 21) &&
      g.hour >= 16 &&
      typeof g.vegetarian === 'boolean',
    'Check guests (1–300), budget ($1–50,000) and time (4–9 PM).',
  )
  return g
}
export function tariff(t) {
  check(
    exact(t, [
      'role',
      'standard',
      'basic',
      'capacity',
      'start',
      'end',
      'vegetarian',
    ]) &&
      ['venue', 'catering'].includes(t.role) &&
      int(t.standard, 50000) &&
      int(t.basic, t.standard) &&
      int(t.capacity, 300) &&
      int(t.end, 21) &&
      int(t.start, t.end) &&
      typeof t.vegetarian === 'boolean',
    'Invalid pricing rules',
  )
  return t
}
export function quote(t, g, tier) {
  tariff(t)
  goal(g)
  check(['standard', 'basic'].includes(tier))
  const reason =
    g.guests > t.capacity
      ? 'capacity'
      : g.hour < t.start || g.hour > t.end
        ? 'schedule'
        : t.role === 'catering' && g.vegetarian && !t.vegetarian
          ? 'diet'
          : null
  return reason
    ? { type: 'reject', reason }
    : { type: 'accept', price: t[tier] * (t.role === 'venue' ? 1 : g.guests) }
}
export function validId(id) {
  return typeof id === 'string' && /^[0-9a-f-]{36}$/.test(id)
}
export function validateRequest(m) {
  const write = ['commit', 'rollback'].includes(m?.type)
  check(
    exact(m, ['type', 'id', 'goal', 'tier', ...(write ? ['price'] : [])]) &&
      validId(m.id) &&
      (write
        ? int(m.price, 15000000)
        : ['propose', 'counter'].includes(m.type)) &&
      ['standard', 'basic'].includes(m.tier) &&
      (write || m.tier === (m.type === 'propose' ? 'standard' : 'basic')),
  )
  goal(m.goal)
  return m
}
export function matches(e, source, origin, id) {
  return (
    !!source &&
    e.source === source &&
    e.origin === origin &&
    e.data?.id === id &&
    validId(id)
  )
}
export function verify(reply, request, expected) {
  check(
    reply?.id === request.id &&
      exact(reply, ['id', ...Object.keys(expected)]) &&
      Object.entries(expected).every(([k, v]) => reply[k] === v),
    'Mismatched response',
  )
  return reply
}
export function graph(entry, n) {
  const a = n?.tools
  check(
    Array.isArray(a) &&
      a.length === 3 &&
      exact(a[2], ['name', 'toolbox']) &&
      a[2].name === 'website_read_state' &&
      a[2].toolbox === a[2].name &&
      a[0].name === entry.front_man &&
      entry.name === n.metadata?.name,
    'Invalid front agent or network',
  )
  const [front, worker] = a
  check(
    front.name !== worker.name &&
      a
        .slice(0, 2)
        .every(
          (x) =>
            exact(x, ['name', 'function', 'instructions', 'tools']) &&
            x.name !== 'website_read_state' &&
            typeof x.name === 'string' &&
            /^[a-z][a-z_0-9]{0,47}$/.test(x.name) &&
            typeof x.function?.description === 'string' &&
            x.function.parameters?.type === 'object' &&
            x.function.parameters.properties?.request?.type === 'string' &&
            typeof x.instructions === 'string' &&
            Array.isArray(x.tools) &&
            !x.class &&
            !x.code &&
            !x.command,
        ),
    'Unsupported agent definition',
  )
  check(
    front.tools.length === 1 &&
      front.tools[0] === worker.name &&
      worker.tools.length === 1 &&
      worker.tools[0] === 'website_read_state',
    'Unresolved reference or composition cycle',
  )
  return { front, worker }
}
export function invoke(network, entry, action) {
  const { front, worker } = graph(entry, network)
  const agents = new Map([
    [front.name, () => agents.get(front.tools[0])()],
    [worker.name, () => action(network.metadata.pactway)],
  ])
  return agents.get(entry.front_man)()
}
