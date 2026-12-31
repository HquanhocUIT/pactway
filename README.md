# Pactway

**Four independent websites negotiate a meetup in your browser.**

[Launch Pactway](https://pactway.vercel.app/) · [See the live manifest](https://pactway.vercel.app/agent-manifest.json) · [Read the walkthrough](docs/DEVPOST.md) · [Reuse the adapter](packages/adapter/README.md)

![Pactway negotiating event services](assets/screenshots/planner.png)

Pactway compares venues and catering, requests lower-cost packages and asks before writing any demo reservation. Try the default brief with 40 guests, $1,200, 6 PM and vegetarian meals. The first two sites miss the budget by $100. Add Foundry Loft to bring the total down to $1,120.

Choose **Start negotiation**, allow the quote round and add `https://pactway-foundry.onrender.com/foundry` as a third site. No account or model key is required for this mode. Set up a model in **AI settings** only if you want to ask the assistant questions. Its read-only site action has no booking privileges.

## Architecture

- Each [deployment](docs/DEPLOY.md) publishes its own data-only graph. The planner interprets the event-specific role and tariff rules locally. Discovery is driven by URLs and verified capabilities. Standard plans are compared before a basic counteroffer round.
- Quotes run through isolated frames. A separate confirmation opens the relevant origin for each demo write. Inspect or cancel a reservation there in the same browser.
- The [protocol inspector](docs/SPEC.md) displays requests, reasons, timings and receipts. Export a run as JSON. [QA notes](docs/QA_REPORT.md) cover the limits of automated verification.
- This is a demonstration with fictional suppliers, fixed prices, whole-hour slots and local records. It has no payment processor, central database or cross-device sync. The assistant uses the reference engine and the event planner uses a bounded, deterministic interpreter for the same published topology.

## Local demo

Use Node.js 22 or newer and Chrome.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4170. The next three ports host Atrium Hall, Sprig Kitchen and Foundry Loft. In another shell run `npm test` and `npm run browser`.

See [the protocol](docs/SPEC.md). Copyright and licensing for the reference browser runtime in vendor/ are described in [its README](vendor/README.md). It comes from cognizant-ai-labs/agentic-web at 9211d76. The project uses Apache-2.0. The build includes DM Sans and Lucide with their licenses.
