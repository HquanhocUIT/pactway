# Browser QA

A fresh Chrome context exercised the live Vercel and Render sites. The same flow ran on ports 4170 through 4173. See tests/browser.js and the screenshots in assets/screenshots.

| Check | Observed result |
| --- | --- |
| Decline contact | Zero cross-origin requests before consent |
| Default brief | $1,590 standard, $1,300 basic, no booking available |
| Add Foundry Loft | Four packages, $1,120 selected |
| Independent storage | Empty first-party ledger before approval, $640 entry after approval and reload |
| Separate approval | Two receipts in exported JSON |
| Cancellation | Venue record disappears in the already-open provider tab |
| 9 PM recovery | Atrium declined, Foundry replaced it and the kitchen stayed within budget |
| Router isolation | An intercepted model request used a stand-in key. No peer request included it. |
| Mobile | No document-level horizontal overflow at 390 × 844 |
| Stage 1 | All four public sites passed the upstream file and Chrome checks with scripted model responses |

The reference engine initially rejected a missing toolbox declaration. The generated graph now includes the registered website_read_state tool. The API key is held only by an in-memory engine instance. No funded model request was performed. The competition checker treats a missing test credential as an informational skip. The checker exercises the assistant. The cross-site demo, consent gates, receipt verification and cancellation are tested separately by Playwright.

Automated tests also cover schedule, capacity and diet refusals, malformed messages, duplicate origins, frame identity, blocked disclosure of extra fields, cycles, unknown references and timeout fallback. The browser demo is a simulated market. No evidence here establishes real provider availability or monetary settlement.
