# Pactway

## Tagline

Four websites negotiate an event in your browser. You decide what gets booked.

## Inspiration

A venue can be affordable on its own and still leave too little for food. A search result rarely tells you whether two independent suppliers can adjust their offers together. We wanted the browser to find that answer and show its work.

## What it does

Pactway takes four constraints from an event brief, asks permission to contact the listed sites and reads their public agent graphs. Each specialist sets its own prices, capacity, hours and dietary policy. The browser checks the offers, requests simpler packages when needed and shows every comparison before a visitor can approve a demo reservation.

Try a meetup for 40 people at 6 PM with vegetarian meals and a $1,200 limit. Atrium Hall and Sprig Kitchen come down from $1,590 to $1,300. Paste the network address of Foundry Loft and Pactway discovers a second venue. Its basic package costs $640. Boxed meals cost $480. The combined offer leaves $80 for the organizer.

## How it works

Each origin publishes a manifest, resolved Neuro SAN graph, links and JavaScript runtime. A deterministic interpreter evaluates the pricing extension locally. A sandboxed frame at each independent site checks its own offer. The browser accepts only replies from the expected window and origin with the correct request identifier and price. No central booking server is required.

The optional assistant uses the reference browser runtime and a visitor-selected model to explain the current plan through a read-only site action. It cannot approve reservations. No key is required for the planner.

## What was difficult

An embedded site's storage can differ from what the organizer sees in a separate tab. An approved write opens a first-party window at the winning origin. The site reads back the saved record before returning a receipt. If that reply is lost, the planner reports an unknown outcome and avoids resending the write.

## Reuse and limits

The open [adapter](https://github.com/HquanhocUIT/pactway/tree/main/packages/adapter) and [publisher configuration](https://github.com/HquanhocUIT/pactway/blob/main/scripts/sites.js) let another developer add a compatible provider. New origins can participate in quotes. Booking access requires explicit deployment configuration. All prices and reservations are illustrative. Records are local to this browser. No payments or real inventory are involved.

## Test instructions

1. Open [Pactway](https://pactway.vercel.app) in a current desktop browser and keep the default brief.
2. Start negotiation and approve the two contacts. Compare the two offers.
3. Choose **Add site**. Paste `https://pactway-foundry.onrender.com/foundry` or use the example. Allow the new run.
4. Compare four packages and inspect the JSON in **Protocol inspector**.
5. Review each booking separately and approve it. Allow the site windows to open. Follow the two links to inspect the saved records.
6. For a refusal, reset and change the time to 9 PM. Atrium Hall declines. Add Foundry Loft to recover.
