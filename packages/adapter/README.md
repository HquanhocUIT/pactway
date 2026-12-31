# Pactway browser adapter

Use [the bundled ES module](https://pactway.vercel.app/adapter.js) from a reviewed, self-hosted copy. The monorepo also exports @pactway/adapter and @pactway/protocol for bundlers. No framework or registry is required.

```js
import { address, discover, exchange } from './adapter.js'

const url = address('https://pactway-foundry.onrender.com/foundry')
const goal = { guests: 40, hour: 18, budget: 1200, vegetarian: true }
if (confirm('Read ' + url.href + ' and request a quote for ' + JSON.stringify(goal) + '?')) {
  const peer = await discover(url.href, new Set([url.href]))
  const reply = await exchange(peer, {
    id: crypto.randomUUID(), type: 'propose', tier: 'standard', goal
  })
  console.log(reply)
}
```

The example assumes the caller is registered as the specialist's planner. A different caller must configure the publisher's home origin and frame-ancestors policy. Unknown callers can inspect the public files without using the action bridge.

## Publish a compatible site

Fork the repository and copy the last provider entry in scripts/sites.js. Give it a unique lowercase id, name, HTTPS domain, brand and tariff. Use the host of your actual planner for the first entry. Run npm ci and npm run build. Publish the matching dist subfolder on its own origin with the headers in its vercel.json. The entry URL is the origin followed by a slash and the network name. The planner takes its initial pair from links.json. Add the new URL through the UI. Restarting the browser clears this choice.

- The caller selects an exact manifest entry, reads a same-origin graph and invokes its front and pricing agent locally. Only the restricted two-agent read_state graph with a supported tariff qualifies.
- Roles are venue (flat USD) and catering (USD per guest). Hours are inclusive event start times. The basic tier may reduce setup or menu extras, never the guest count or dietary request.
- In an iframe the peer only responds to propose and counter. commit and rollback require a separate user gesture and registered first-party popup. IDs bind ready messages, requests and replies.
- Cap a run at four origins and two rounds. Public reads retry once on timeout or transport errors. Writes never retry. Retain the entire approved request for a cancellation.
- The role extension is specific to Pactway. It does not run arbitrary third-party code or accept arbitrary Neuro SAN graphs as suppliers.

Apache-2.0. See the repository LICENSE.
