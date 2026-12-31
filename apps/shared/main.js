import {
  createIcons,
  Workflow,
  Terminal,
  Sparkles,
  CodeXml,
  ArrowRight,
  Users,
  Clock3,
  Leaf,
  Network,
  Plus,
  ChevronRight,
  Download,
  ShieldCheck,
  RotateCcw,
  SlidersHorizontal,
  Activity,
  Check,
  Globe,
  ClipboardList,
  Layers,
  ExternalLink,
  Play,
  Trash2,
} from 'lucide'
import { invoke, goal, quote } from '@pactway/protocol'
import { read, address, exchange } from '@pactway/adapter'
import { setReader } from '/site-actions.js'
import { plan } from '../site-a/src/core/plan.js'
import { building } from './art.js'
import { assistant } from './assistant.js'
const $ = (s) => document.querySelector(s),
  app = $('#app'),
  modal = $('#modal')
const icons = () =>
  createIcons({
    icons: {
      Workflow,
      Terminal,
      Sparkles,
      CodeXml,
      ArrowRight,
      Users,
      Clock3,
      Leaf,
      Network,
      Plus,
      ChevronRight,
      Download,
      ShieldCheck,
      RotateCcw,
      SlidersHorizontal,
      Activity,
      Check,
      Globe,
      ClipboardList,
      Layers,
      ExternalLink,
      Play,
      Trash2,
    },
  })
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const money = (n) => '$' + n.toLocaleString('en-US')
const pretty = (data) => '<pre>' + esc(JSON.stringify(data, null, 2)) + '</pre>'
const icon = (name) => '<i data-lucide="' + name + '"></i>'
const time = (h) => h - 12 + ':00 PM'
const config = await read('/site.json')
const manifest = await read('/agent-manifest.json'),
  entry = manifest.networks[0]
const network = await read(entry.hocon)
const run = (action) => invoke(network, entry, action)
assistant()
$('#ai').disabled = false
$('#tabs').inert = false
function dialog(title, body) {
  modal.querySelector('article').innerHTML =
    '<button class="close" aria-label="Close">×</button><h2>' +
    title +
    '</h2>' +
    body
  modal.querySelector('.close').onclick = () => modal.close()
  if (!modal.open) modal.showModal()
  icons()
}
function provider() {
  $('#tabs').hidden = true
  const rules = config.rules
  document.title = config.brand + ' · Agent site'
  const orders = () =>
    Object.keys(localStorage)
      .filter((k) => k.startsWith('pactway:'))
      .map((k) => JSON.parse(localStorage.getItem(k)))
  setReader(() => ({
    rules,
    reservations: orders().map(({ goal, price, tier }) => ({
      goal,
      price,
      tier,
    })),
  }))
  function render() {
    app.innerHTML =
      '<div class="provider"><section class="card intro">' +
      building(config.name) +
      '<div><small>' +
      esc(rules.role) +
      ' &nbsp; / &nbsp; Independent agent</small><h1>' +
      esc(config.brand) +
      '</h1><p>' +
      rules.capacity +
      ' guests max · ' +
      time(rules.start) +
      ' – ' +
      time(rules.end) +
      (rules.role === 'catering' ? ' · Vegetarian available' : '') +
      '</p><code>' +
      location.origin +
      '/' +
      config.name +
      '</code></div></section><section class="card box"><h2>Check a quote</h2><p>Standard ' +
      money(rules.standard) +
      ' · Basic ' +
      money(rules.basic) +
      (rules.role === 'venue' ? ' per event' : ' per guest') +
      '</p><div class="pair"><label>Guests<input type="number" id="count" value="40"></label><label>Start time<select id="slot">' +
      hours() +
      '</select></label></div><button id="test" class="green">Check availability</button><p id="quote" role="status"></p></section><section class="card box" id="ledger"><h2>Reservations <small>' +
      orders().length +
      '</small></h2><p>Demo records saved on this origin in this browser.</p>' +
      orders()
        .map(
          (o) =>
            '<div class="record"><b>Confirmed · ' +
            money(o.price) +
            '</b><p>' +
            o.goal.guests +
            ' guests · ' +
            time(o.goal.hour) +
            ' · ' +
            o.tier +
            '</p><code>' +
            esc(o.id) +
            '</code><button data-cancel="' +
            esc(o.id) +
            '">Cancel reservation</button></div>',
        )
        .join('') +
      '</section><a href="' +
      config.home +
      '">← Open Pactway planner</a></div>'
    $('#test').onclick = () => {
      try {
        const result = run((t) =>
          quote(
            t,
            {
              guests: +$('#count').value,
              budget: 1200,
              hour: +$('#slot').value,
              vegetarian: true,
            },
            'basic',
          ),
        )
        $('#quote').textContent = result.reason
          ? 'Unavailable · ' + result.reason
          : 'Basic package available for ' + money(result.price)
      } catch (e) {
        $('#quote').textContent = e.message
      }
    }
    document.querySelectorAll('[data-cancel]').forEach(
      (b) =>
        (b.onclick = () => {
          if (
            confirm(
              'Cancel this demo reservation at ' +
                location.origin +
                '? ' +
                b.dataset.cancel,
            )
          ) {
            localStorage.removeItem('pactway:' + b.dataset.cancel)
            render()
          }
        }),
    )
    icons()
  }
  render()
  addEventListener('storage', render)
}
function hours() {
  return [16, 17, 18, 19, 20, 21]
    .map(
      (h) =>
        '<option value="' +
        h +
        '" ' +
        (h === 18 ? 'selected' : '') +
        '>' +
        time(h) +
        '</option>',
    )
    .join('')
}
async function planner() {
  const { peers } = config,
    links = await read('/links.json'),
    owners = new Set(peers.map((p) => new URL(p.url).origin))
  let urls = Object.values(links.networks[config.name]),
    events = [],
    result = null,
    busy = false,
    inspecting = false,
    records = [],
    states = {},
    attempt = 0
  app.innerHTML =
    '<div id="workspace"><div class="heading"><div><h1>Event planner</h1><p>Find a venue and catering within your budget.</p></div><div class="row"><span class="badge">' +
    icon('layers') +
    ' Deterministic sandbox</span><button id="reset">' +
    icon('rotate-ccw') +
    ' Reset</button></div></div>' +
    '<div class="workspace"><section class="card brief"><h2>' +
    icon('sliders-horizontal') +
    ' Event brief</h2><label>Goal<textarea id="goal" rows="3">Plan a meetup for 40 guests at 6 PM with vegetarian food under $1,200.</textarea></label>' +
    '<div class="pair"><label>Guests<div class="field">' +
    icon('users') +
    '<input id="guests" value="40" type="number" min="1" max="300"></div></label><label>Budget (USD)<div class="field"><b>$</b><input id="budget" value="1200" type="number" min="1" max="50000"></div></label></div>' +
    '<label>Start time<div class="field">' +
    icon('clock-3') +
    '<select id="hour">' +
    hours() +
    '</select></div></label>' +
    '<label class="diet">' +
    icon('leaf') +
    ' Vegetarian meals<input type="checkbox" role="switch" id="veg" checked></label>' +
    '<div class="warn" id="notice" role="status"></div><button id="run" class="green">Start negotiation ' +
    icon('arrow-right') +
    '</button></section>' +
    '<section class="card network"><div class="bar"><h2>' +
    icon('network') +
    ' Agent network</h2><button id="manage">' +
    icon('plus') +
    ' Add site</button></div><div id="map"></div><div class="legend"><span id="count"></span><span>' +
    icon('shield-check') +
    ' Approval required for bookings</span></div></section></div>' +
    '<section class="card outcome" id="outcome" aria-live="polite" hidden></section><section class="card activity"><div class="bar"><h2>' +
    icon('activity') +
    ' Activity log</h2><button class="link" id="all">Open inspector ' +
    icon('arrow-right') +
    '</button></div><div id="log"></div></section></div><section id="inspector" hidden><div class="heading"><div><h1>Protocol inspector</h1><p>Inspect consent, agent messages and receipts in this tab.</p></div><button id="export">' +
    icon('download') +
    ' Export JSON</button></div><div class="card" id="entries"></div></section>'
  const fields = () => ({
    guests: +$('#guests').value,
    budget: +$('#budget').value,
    hour: +$('#hour').value,
    vegetarian: $('#veg').checked,
  })
  const notice = (t) => ($('#notice').textContent = t)
  setReader(() => ({
    constraints: fields(),
    roles: config.rules.roles,
    offers:
      result?.cards.map((c) => ({
        total: c.total,
        tier: c.tier,
        eligible: c.eligible,
      })) || [],
    confirmed: records.filter((r) => r.state === 'committed').length,
  }))
  function view(on) {
    inspecting = on
    $('#workspace').hidden = on
    $('#inspector').hidden = !on
    $('#planner').classList.toggle('active', !on)
    $('#inspect').classList.toggle('active', on)
    if (on) logs()
    scrollTo(0, 0)
  }
  $('#inspect').onclick = $('#all').onclick = () => view(true)
  $('#planner').onclick = () => view(false)
  $('#export').onclick = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' }),
    )
    a.download = 'pactway-trace.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  function logs() {
    $('#log').innerHTML =
      events
        .slice(-4)
        .reverse()
        .map(
          (e) =>
            '<div class="line"><span>' +
            e.at.slice(11, 19) +
            '</span>' +
            esc(e.label) +
            '<code>' +
            e.ms +
            ' ms</code></div>',
        )
        .join('') ||
      '<div class="line"><span class="dot"></span>Ready to negotiate. No sites contacted yet.</div>'
    if (inspecting)
      $('#entries').innerHTML =
        events
          .map(
            (e, i) =>
              '<details><summary><code>' +
              ('0' + (i + 1)).slice(-2) +
              '</code>' +
              esc(e.label) +
              '<code>' +
              e.ms +
              ' ms</code></summary>' +
              pretty(e) +
              '</details>',
          )
          .join('') ||
        '<p class="box">Start a negotiation to capture messages.</p>'
  }
  function log(label, payload, ms = 0) {
    events.push({
      at: new Date().toISOString(),
      label,
      payload,
      ms: Math.round(ms),
    })
    if (events.length > 200) events.shift()
    logs()
  }
  function map() {
    const slots =
      urls.length <= 3
        ? [
            [21, 26],
            [82, 51],
            [21, 76],
          ]
        : [
            [24, 26],
            [76, 26],
            [24, 76],
            [76, 76],
          ]
    const label = (url, i) => {
      const item = result?.peers.find((p) => p.url === url),
        fallback = peers.find((p) => p.url === url)
      const name = url.split('/').pop(),
        brand = item?.brand || fallback?.label || name
      const role =
        item?.rules.role ||
        (fallback ? (name === 'sprig' ? 'Catering' : 'Venue') : 'New peer')
      return (
        '<button class="node" data-url="' +
        esc(url) +
        '" style="left:' +
        slots[i][0] +
        '%;top:' +
        slots[i][1] +
        '%">' +
        building(name) +
        '<span><b>' +
        esc(brand) +
        '</b><em>' +
        esc(states[url] || role) +
        '</em></span></button>'
      )
    }
    $('#map').innerHTML =
      '<svg class="wires" viewBox="0 0 100 100" preserveAspectRatio="none">' +
      slots
        .slice(0, Math.max(3, urls.length))
        .map(
          ([x, y], i) =>
            '<path class="' +
            (urls[i] ? 'wire' : 'ghost') +
            '" d="M51 50 Q' +
            x +
            ' 50 ' +
            x +
            ' ' +
            y +
            '"/>',
        )
        .join('') +
      '</svg><div class="node hub">' +
      building('pactway') +
      '<span><b>Pactway</b><em>Orchestrator</em></span></div>' +
      urls.map(label).join('') +
      (urls.length < 3
        ? '<button id="empty">' + icon('plus') + ' Add venue</button>'
        : '')
    if ($('#empty')) $('#empty').onclick = add
    document
      .querySelectorAll('.node[data-url]')
      .forEach((b) => (b.onclick = () => detail(b.dataset.url)))
    $('#count').innerHTML =
      '<b class="dot"></b>' +
      urls.length +
      ' peer sites · ' +
      (busy
        ? 'Working'
        : result
          ? result.peers.length + ' discovered'
          : 'Standby')
    $('#map').classList.toggle('running', busy)
    icons()
  }
  function detail(url) {
    if (busy) return
    const peer = result?.peers.find((p) => p.url === url)
    dialog(
      'Network details',
      '<p>' +
        esc(url) +
        '</p>' +
        (peer
          ? pretty(peer.rules)
          : '<p>Capabilities will be verified during discovery.</p>') +
        '<div class="row"><a target="_blank" rel="noopener noreferrer" href="' +
        esc(new URL(url).origin) +
        '">Visit site ↗</a><button id="remove">Remove site</button></div>',
    )
    $('#remove').disabled = busy || urls.length <= 1 || locked()
    $('#remove').onclick = () => {
      urls = urls.filter((u) => u !== url)
      modal.close()
      invalidate()
    }
  }
  const locked = () =>
    records.some((r) => r.state === 'committed' || r.state === 'unknown')
  function invalidate() {
    result = null
    records = []
    states = {}
    notice('')
    map()
    outcome()
  }
  function freeze() {
    document
      .querySelectorAll(
        '.brief input,.brief select,.brief textarea,#run,#manage,#empty',
      )
      .forEach((b) => (b.disabled = busy || locked()))
    $('#reset').disabled = busy
  }
  function add() {
    if (busy || locked()) return
    const suggestion = peers.find((p) => !urls.includes(p.url))
    dialog(
      'Add a peer site',
      '<p>Paste a Pactway-compatible network URL. Discovery starts after your approval.</p><label>Network URL<input type="url" id="url" placeholder="https://example.org/network"></label>' +
        (suggestion
          ? '<button id="example">Use ' + suggestion.label + ' example</button>'
          : '') +
        '<p id="invalid" class="warn"></p><button class="green" id="join">Add to network</button>',
    )
    if (suggestion)
      $('#example').onclick = () => ($('#url').value = suggestion.url)
    $('#join').onclick = () => {
      try {
        const u = address($('#url').value.trim())
        if (
          urls.some((url) => new URL(url).origin === u.origin) ||
          urls.length >= 4
        )
          throw Error('Use a new origin. Four peers maximum.')
        urls.push(u.href)
        modal.close()
        invalidate()
        consent()
      } catch (e) {
        $('#invalid').textContent = e.message
      }
    }
  }
  $('#manage').onclick = add
  $('#reset').onclick = () => {
    if (
      !locked() ||
      confirm('Clear this session? Existing records stay at their sites.')
    )
      location.reload()
  }
  $('#goal').oninput = () => {
    invalidate()
    const s = $('#goal').value.toLowerCase()
    const n = s.match(/(\d+)\s*(?:people|attendees|guests|participants)/),
      b = s.match(/(?:\$|budget\s+|under\s+)([\d,]+)/),
      h = s.match(/(\d{1,2})(?::00)?\s*pm/)
    if (n) $('#guests').value = n[1]
    if (b) $('#budget').value = b[1].replaceAll(',', '')
    if (h) $('#hour').value = +h[1] + 12
    $('#veg').checked =
      /vegetarian|meatless/.test(s) && !s.includes('non-vegetarian')
    notice('Check the fields below. Only these four constraints are applied.')
  }
  document.querySelectorAll('.brief input,.brief select').forEach(
    (el) =>
      (el.oninput = () => {
        invalidate()
        const g = fields()
        $('#goal').value =
          'Plan a meetup for ' +
          g.guests +
          ' guests at ' +
          time(g.hour) +
          ' with ' +
          (g.vegetarian ? 'vegetarian ' : '') +
          'food under ' +
          money(g.budget) +
          '.'
      }),
  )
  function consent() {
    if (busy || locked()) return
    let g
    try {
      g = goal(fields())
    } catch (e) {
      notice(e.message)
      return
    }
    dialog(
      'Allow this negotiation?',
      '<p>' +
        g.guests +
        ' guests · ' +
        time(g.hour) +
        ' · ' +
        money(g.budget) +
        ' max · ' +
        (g.vegetarian ? 'Vegetarian' : 'Any menu') +
        '</p><p>Allow one run to fetch public manifests and graphs, then share these four constraints for up to two quote rounds at each listed site.</p>' +
        urls
          .map((url) => '<code class="dest">' + esc(url) + '</code>')
          .join('') +
        '<p>No booking or AI key will be sent.</p><div class="row"><button id="deny">Decline</button><button class="green" id="allow">Allow & negotiate</button></div>',
    )
    $('#deny').onclick = () => {
      modal.close()
      log('Contact denied', { urls })
      notice('Contact denied. No requests sent.')
    }
    $('#allow').onclick = async () => {
      modal.close()
      busy = true
      attempt++
      invalidate()
      freeze()
      log('Run ' + attempt + ' · contact approved', {
        urls: [...urls],
        goal: g,
      })
      try {
        result = await run((rules) => {
          if (rules.roles.join() !== 'venue,catering')
            throw Error('Unsupported role list')
          return plan(g, urls, new Set(urls), log)
        })
        for (const url of urls)
          states[url] = result.peers.some((p) => p.url === url)
            ? 'No offer'
            : 'Unavailable'
        for (const c of [...result.cards].reverse())
          for (const o of c.offers)
            states[o.peer.url] =
              money(o.price) +
              (c === result.winner ? ' · Selected' : ' · Offer')
        records = (result.winner?.offers || []).map((o) => ({
          ...o,
          state: 'pending',
        }))
      } catch (e) {
        notice(e.message)
        log('Stopped', { error: e.message })
      } finally {
        busy = false
        map()
        freeze()
        outcome()
        if (
          result &&
          $('#outcome').getBoundingClientRect().top > innerHeight - 90
        )
          $('#outcome').scrollIntoView({ block: 'center', behavior: 'smooth' })
      }
    }
  }
  $('#run').onclick = consent
  function outcome() {
    const node = $('#outcome')
    node.hidden = !result
    if (!result) return
    const { cards, winner } = result,
      low = cards[0],
      done =
        records.length === 2 && records.every((r) => r.state === 'committed')
    const title = records.some((r) => r.state === 'unknown')
      ? 'Check the destination · outcome unknown'
      : done
        ? 'Both reservations confirmed'
        : winner
          ? 'Ready for approval'
          : low
            ? money(low.total - low.goal.budget) + ' over budget'
            : 'No compatible pair'
    node.innerHTML =
      '<div class="bar"><h2>' +
      title +
      '</h2><strong>' +
      (low ? money(low.total) + ' / ' + money(low.goal.budget) : '') +
      '</strong></div>' +
      (!winner
        ? '<div class="explain">' +
          (low
            ? 'Try a second venue or increase your budget.'
            : 'Check capacity, time and site availability in the activity log.') +
          ' <button id="alternative">Add site +</button></div>'
        : '<div class="explain">' +
          money(winner.goal.budget - winner.total) +
          ' under budget · ' +
          (winner.tier === 'basic'
            ? 'Basic setup and boxed meals'
            : 'Full setup and buffet') +
          ' · Demo only</div>') +
      records
        .map(
          (r, i) =>
            '<div class="line deal"><a target="_blank" rel="noopener noreferrer" href="' +
            esc(r.peer.origin) +
            '">' +
            esc(r.peer.brand) +
            ' ↗</a><b>' +
            money(r.price) +
            '</b><span>' +
            r.state +
            '</span>' +
            (r.state === 'unknown'
              ? 'Check site'
              : !owners.has(r.peer.origin)
                ? 'Quote only'
                : '<button class="action" data-index="' +
                  i +
                  '">' +
                  (r.state === 'committed'
                    ? 'Review cancellation'
                    : 'Review booking') +
                  '</button>') +
            '</div>',
        )
        .join('') +
      (cards.length
        ? '<details id="compare"><summary>Compare ' +
          cards.length +
          ' packages</summary>' +
          cards
            .map(
              (c) =>
                '<div class="line"><span>' +
                esc(c.offers.map((o) => o.peer.brand).join(' + ')) +
                '</span><span>' +
                c.tier +
                '</span><b>' +
                money(c.total) +
                '</b><em>' +
                (c === winner
                  ? 'Selected'
                  : c.eligible
                    ? 'Higher price'
                    : money(c.total - c.goal.budget) + ' over') +
                '</em></div>',
            )
            .join('') +
          '</details>'
        : '')
    if ($('#alternative')) $('#alternative').onclick = add
    document
      .querySelectorAll('.action')
      .forEach(
        (b) => (b.onclick = () => review(records[Number(b.dataset.index)])),
      )
  }
  function review(r) {
    if (busy || r.state === 'unknown') return
    const undo = r.state === 'committed'
    const req = {
      ...r.request,
      type: undo ? 'rollback' : 'commit',
      price: r.price,
    }
    dialog(
      undo ? 'Cancel reservation?' : 'Confirm demo booking',
      '<p><b>' +
        esc(r.peer.brand) +
        ' · ' +
        money(r.price) +
        '</b></p><code class="dest">' +
        esc(r.peer.origin) +
        '</code><p>This opens the site to ' +
        (undo ? 'remove' : 'save') +
        ' one local record. No payment.</p>' +
        pretty(req) +
        '<button id="commit" class="green">' +
        (undo ? 'Confirm cancellation' : 'Approve booking') +
        '</button>',
    )
    $('#commit').onclick = async () => {
      busy = true
      freeze()
      modal.close()
      const t = performance.now()
      log('Approved ' + req.type, { origin: r.peer.origin, req })
      try {
        const receipt = await exchange(r.peer, req, owners)
        r.state = undo ? 'pending' : 'committed'
        log(
          r.peer.brand + ' · ' + receipt.type,
          { origin: r.peer.origin, receipt },
          performance.now() - t,
        )
      } catch (e) {
        if (e.message.startsWith('Unknown')) r.state = 'unknown'
        notice(e.message)
        log(e.message, { id: req.id })
      } finally {
        busy = false
        freeze()
        outcome()
      }
    }
  }
  logs()
  map()
  freeze()
}
if (config.name === 'pactway') await planner()
else provider()
