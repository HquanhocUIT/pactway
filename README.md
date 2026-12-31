# Pactway

**Four independent websites negotiate a meetup in your browser.**

Pactway compares venues and catering, requests lower-cost packages and asks before writing any demo reservation. Try the default brief with 40 guests, $1,200, 6 PM and vegetarian meals. The first two sites miss the budget by $100. Add Foundry Loft to bring the total down to $1,120.

## Local demo

Use Node.js 22 or newer and Chrome.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4170. The next three ports host Atrium Hall, Sprig Kitchen and Foundry Loft. In another shell run `npm test` and `npm run browser`.

See [the protocol](docs/SPEC.md). Copyright and licensing for the reference browser runtime in vendor/ are described in [its README](vendor/README.md). It comes from cognizant-ai-labs/agentic-web at 9211d76. The project uses Apache-2.0. The build includes DM Sans and Lucide with their licenses.
