import {
  matches,
  validId,
  validateRequest,
  quote,
  check,
} from '@pactway/protocol'
import { read } from '@pactway/adapter'
const { home, rules } = await read('/site.json')
const id = location.hash.slice(1),
  embedded = parent !== window,
  caller = embedded ? parent : opener
check(caller && validId(id) && home !== location.origin)
function handle(e) {
  if (!matches(e, caller, home, id)) return
  removeEventListener('message', handle)
  try {
    const req = validateRequest(e.data)
    const answer = quote(rules, req.goal, req.tier)
    if (embedded) {
      check(['propose', 'counter'].includes(req.type))
      caller.postMessage({ id, ...answer }, home)
      return
    }
    check(
      ['commit', 'rollback'].includes(req.type) &&
        answer.type === 'accept' &&
        req.price === answer.price,
    )
    const key = 'pactway:' + id,
      record = JSON.stringify({ ...req, type: 'commit' })
    if (req.type === 'commit') {
      check(!localStorage.getItem(key))
      localStorage.setItem(key, record)
      check(localStorage.getItem(key) === record)
    } else {
      check(localStorage.getItem(key) === record)
      localStorage.removeItem(key)
      check(!localStorage.getItem(key))
    }
    caller.postMessage(
      {
        id,
        type: req.type === 'commit' ? 'committed' : 'cancelled',
        price: req.price,
      },
      home,
    )
  } catch {
    caller.postMessage({ id, type: 'error' }, home)
  }
}
addEventListener('message', handle)
caller.postMessage({ id, type: 'ready' }, home)
