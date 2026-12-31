# Pactway and MVP 0.3
Read [the competition specification at opening](https://github.com/cognizant-ai-labs/agentic-web/blob/e4a8727/docs/worldwide_agentic_web_mvp_spec.md) and the [current specification](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md).

Every origin serves agent-manifest.json, links.json, a resolved Neuro SAN JSON graph, runtime/engine.js and a read-only website action. Production uses HTTPS. The reference engine supports the optional assistant. The planner interprets the same graph with a restricted local pricing vocabulary. The cross-site booking protocol extends section 3.2. Only declarative data travels into the caller. Each site's own actions run at that site.

The user explicitly permits a bounded round of public reads and quote messages. Each write needs a separate review showing its origin, request identifier and payload. A missing receipt after dispatch is an unknown outcome. Writes never retry. A rollback is a separate confirmed cancellation. No network receives private context.
