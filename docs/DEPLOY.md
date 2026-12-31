# Deployment

Run npm ci and npm run build from the root using Node.js 22 or newer. Each directory contains static files. The production URLs are assigned in scripts/sites.js. Update these before a fork goes live. Keep the four sites on separate HTTPS origins. Never put an API key in a build variable.

| Directory | Site | Host |
| --- | --- | --- |
| dist/a | [Pactway](https://pactway.vercel.app/) | Vercel |
| dist/b | [Atrium Hall](https://pactway-atrium.vercel.app/) | Vercel |
| dist/c | [Sprig Kitchen](https://pactway-sprig.vercel.app/) | Vercel |
| dist/d | [Foundry Loft](https://pactway-foundry.onrender.com/) | Render static site |

For each Vercel output, run vercel link in the matching subfolder once and vercel deploy --prod there after each production build. Render builds the main branch from GitHub and publishes dist/d. The blueprint for a fresh instance is render.yaml. Keep its frame-ancestors aligned with the new planner origin. The live service was configured via the Render API. Do not deploy a local development build.

Test a public host by setting SITE to its planner origin and running npm run browser. Run the upstream script from [agentic-web](https://github.com/cognizant-ai-labs/agentic-web/tree/main/conformance) with node conformance/check_site.mjs https://pactway.vercel.app/. A real provider request requires a separate conformance test credential.
