import { Engine } from '/runtime/engine.js'
const $ = (s) => document.querySelector(s)
export function assistant() {
  let engine,
    turns = 0
  const status = (t) => ($('#status').textContent = t)
  $('#ai').onclick = () => ($('#assistant').hidden = !$('#assistant').hidden)
  $('#assistant .close').onclick = () => ($('#assistant').hidden = true)
  function clear() {
    engine = null
    turns = 0
    $('#key').value = ''
    $('#messages').replaceChildren()
    status('No key connected.')
  }
  let selectedRouter = $('#router').value
  $('#router').onchange = () => {
    if (selectedRouter === $('#router').value) return
    selectedRouter = $('#router').value
    clear()
    $('#model').value =
      ($('#router').value.includes('openrouter') ? 'openai/' : '') +
      'gpt-4o-mini'
  }
  $('#model').onchange = () => {
    if (engine) clear()
  }
  $('#credentials').onsubmit = (e) => e.preventDefault()
  $('#forget').onclick = clear
  $('#save').onclick = () => {
    const key = $('#key').value.trim(),
      model = $('#model').value.trim()
    if (!key || !model) return status('Enter your model and API key.')
    clear()
    status('Loading agents…')
    $('#send').disabled = true
    try {
      const next = new Engine({
        byokKey: key,
        routerOverride: $('#router').value,
        modelOverride: model,
      })
      next.onConsent = async (info) =>
        confirm(
          'Allow contact with ' + info.peerOrigin + ' for this agent request?',
        )
          ? 'allow'
          : 'decline'

      engine = next
      status('Ready · ' + model + ' · read-only tools')
    } catch {
      status('Network setup failed. Check your router and model.')
    } finally {
      $('#send').disabled = false
    }
  }
  $('#send').onclick = async () => {
    const prompt = $('#ask').value.trim(),
      active = engine
    if (!active || !prompt)
      return status('Save a key and enter a message first.')
    if (prompt.length > 1500) return status('Use fewer than 1,500 characters.')
    if (turns++ >= 6) {
      active.resetHistory()
      turns = 1
      $('#messages').replaceChildren()
    }
    $('#send').disabled = true
    $('#ask').value = ''
    const answer = document.createElement('p')
    answer.textContent = 'Thinking…'
    $('#messages').append(answer)
    try {
      for await (const event of active.streamTurn(prompt)) {
        if (event.type === 'turn.completed')
          answer.textContent = event.result.text
      }
    } catch {
      answer.textContent =
        'Agent request failed. Check the model, credentials and provider limits.'
    } finally {
      $('#send').disabled = false
      answer.scrollIntoView({ block: 'nearest' })
    }
  }
}
