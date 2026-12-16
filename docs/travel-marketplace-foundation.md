# Wandering Guidebook: travel marketplace foundation

Status: architecture preparation only. This document does not add booking functionality, change the database, or connect external suppliers. It defines the product and technical direction for the next implementation phase.

## Commercial and growth strategy

Wandering Guidebook should launch as a **freemium travel platform** and grow into a broad, trusted travel marketplace.

### Free access as the growth engine

The free experience should be useful on its own and make it easy for travellers to discover the product:
- browse public destination guides, community stories and recommendations;
- explore available travel categories and supplier options;
- use a useful baseline of trip-planning and itinerary tools;
- save or organise a limited set of trip ideas where supported by the existing account system.

Do not put basic discovery behind a paywall. Free users should be able to understand the platform's value before being asked to subscribe.

### Early-adopter membership

Offer an optional paid membership from the beginning, with a clearly described introductory price and benefits that exist at launch. Potential benefits include:
- full access to designated Premium guides and curated destination collections;
- enhanced trip-planning and organisation features;
- member-only travel research, alerts or offers only when genuinely available;
- additional convenience features as they are built and tested.

Keep the existing Premium guide entitlement and payment implementation intact. Do not promise benefits that are not implemented. Early-adopter pricing should have explicit terms. Where commercially and technically practical, honour the founding members' agreed rate for as long as their membership remains eligible, while future cohorts can be offered higher prices as the product and value expand. Any price changes must be transparent, communicated in advance and comply with applicable consumer and subscription laws. Never silently change an existing member's price.

### Expansion and monetisation

Grow the paid proposition in stages:
1. Launch with a useful free tier and a simple, affordable founding-member offer.
2. Learn which benefits drive activation, retention and willingness to pay.
3. Improve the product before raising the price for new subscribers.
4. Introduce higher membership tiers only when they provide distinct, deliverable value.
5. Earn marketplace revenue through clearly disclosed affiliate commissions, referral fees or approved booking commissions as supplier contracts permit.

Membership revenue and transaction revenue are separate business models. A subscription must not be represented as including travel bookings, discounts or priority inventory unless the relevant supplier agreements actually provide them.

### The long-term ambition: an Amazon-like travel marketplace

The long-term goal is one place to discover, compare, organise and book a broad range of travel products worldwide: stays, flights, trains, buses, car hire, transfers, tours, attractions, events, nightlife, restaurants and local experiences.

"Worldwide" is a direction, not a launch claim. Coverage will expand country by country and category by category according to supplier availability, partner approval, local regulations, customer support capability and operational reliability. The platform should make supplier choice and fulfilment transparent rather than imply that Wandering Guidebook itself operates every service.

## Customer and transaction strategy

The marketplace must support both single-product intent and full-trip planning. A customer may arrive only to buy one tour, one nightclub ticket, one restaurant reservation or one airport transfer; they must not be forced through a holiday-planning funnel or required to purchase a subscription. Another customer may organise a complete budget trip, a group holiday or a high-value luxury stay. Both use the same marketplace, account and transaction foundations.

Design around independent transactions as well as trips:
- Each product category can be discovered and purchased independently where a supplier integration supports it.
- A booking should not require a linked trip; trip association is optional and can be added later.
- Measure transaction economics by category and supplier: gross booking value, platform commission or net-rate margin, payment costs, refunds, support effort and contribution margin.
- Measure customer value across repeat purchases, but never assume every customer is booking a complete holiday.
- Support a broad range of budgets without labelling the whole brand as budget-only or luxury-only.
- Compare equivalent products and disclose total price, mandatory fees, inclusions, availability and cancellation terms. Do not present a lower price as equivalent when the product or conditions differ.
- Prefer direct supplier agreements and authorised distribution where commercially available. A supplier's public direct price does not itself grant resale rights or a wholesale rate.
- Where direct supply is unavailable, use approved affiliate, referral or authorised reseller arrangements and make the fulfilment provider clear.

Membership is a separate optional layer over the marketplace. Keep free discovery and individual purchases available. Higher membership tiers may later offer additional support, discounts, priority handling or exclusive benefits only when those benefits are contractually available, operationally deliverable and priced against their real cost. Do not add new subscription prices or promise 24/7 human support until the existing payment and support operations can deliver them.

## Product objective

Build Wandering Guidebook into a multi-category travel marketplace: one customer experience for discovering, comparing, organising and booking accommodation, flights and ground transport, tours and activities, nightlife/events, restaurants and local experiences.

The community, stories, destination guides and reviews are the discovery and trust layer. Booking and transaction services are the commercial engine.

The product should minimise the need for customers to research across separate websites. Do not claim universal coverage: availability depends on supplier contracts, API access, geography and inventory.

## Customer-facing product areas

1. **Universal discovery** — search by destination, dates, party size, budget and category; filter and compare results.
2. **Stays** — hotels, apartments, villas, hostels and resorts.
3. **Transport** — flights, trains, buses, car hire and airport transfers.
4. **Things to do** — tours, attractions, excursions, tickets and experiences.
5. **Events and nightlife** — clubs, parties, festivals, concerts and event tickets.
6. **Food and reservations** — restaurants and dining experiences where a supported reservation provider is available.
7. **Trip workspace** — saved options, itinerary, booking references, dates and supplier links/status.
8. **Community and trust** — stories, destination advice, reviews and contributor profiles.
9. **Membership** — existing Premium guides and benefits remain a separate entitlement.

## Non-negotiable product principles

- One Wandering Guidebook account and a coherent trip dashboard.
- Clearly identify the actual supplier and who fulfils each booking.
- Show live availability/prices only when returned by a supplier in the current search; label estimates and cached information clearly.
- Never fabricate inventory, prices, discounts, ratings, review counts, event listings or booking confirmations.
- Do not say a booking is confirmed until the supplier confirms it.
- Preserve supplier cancellation, refund, payment and customer-support terms; show them before checkout.
- Do not store or process raw card details. Use approved supplier checkout or a compliant payment provider/tokenised flow.
- Do not scrape supplier sites or bypass access restrictions. Use approved APIs, affiliate feeds, deep links or direct contracts.
- Keep secrets and supplier credentials in Lovable-managed Secrets/server-side configuration, never in browser code or Git.
- Keep existing memberships, Premium guide content, Paddle/webhook logic and role protections isolated from marketplace transactions.
- Keep free access useful; paid membership must unlock clearly defined, implemented benefits.
- Make introductory pricing, renewal terms and future price changes transparent. Never silently reprice an existing subscription.

## Integration architecture

Create a provider-neutral server-side integration layer. Each provider adapter should map its supplier-specific request/response into a common internal model.

Suggested modules (names are proposals, not existing files):
- `src/lib/marketplace/types.ts` — common types for search, offer, availability, supplier, booking, cancellation and status.
- `src/lib/marketplace/providers/<provider>.server.ts` — server-only supplier adapters.
- `src/lib/marketplace/search.server.ts` — fan-out search, timeouts, partial failures and result normalisation.
- `src/lib/marketplace/bookings.server.ts` — booking initiation, supplier confirmation, cancellation and reconciliation.
- `src/lib/marketplace/itinerary.server.ts` — trip records and booking references.
- `src/lib/marketplace/policies.ts` — source labels, freshness, booking state and supplier attribution.

Do not create empty mock adapters that appear to provide live inventory. A provider is enabled only after credentials, partner approval, legal terms, test environment and end-to-end verification are complete.

### Common offer model

Each offer should carry, at minimum:
- provider and supplier identifiers;
- category and product identifiers;
- title, description and location;
- dates, party/guest constraints and availability timestamp;
- total price, currency, taxes/fees inclusion and price type;
- cancellation/refund terms where supplied;
- rating and review source, only where the supplier provides them;
- checkout mode: native supplier checkout, approved hosted checkout, or outbound affiliate link;
- deep link / booking token stored securely as appropriate;
- last checked timestamp and explicit live/estimate status.

### Booking lifecycle

Use an explicit state machine such as:
- `search_result`
- `selection_pending`
- `price_recheck_required`
- `checkout_started`
- `supplier_pending`
- `confirmed`
- `failed`
- `cancel_requested`
- `cancelled`
- `refund_pending`
- `refunded`

A browser redirect or payment authorisation is not proof of supplier confirmation. Persist supplier reference, idempotency key, timestamps and status events. Reconcile uncertain states with the supplier before telling the customer the booking succeeded. Keep booking transaction records separate from Premium membership/subscription records.

## Supplier strategy and order of work

Supplier access and commercial approval are prerequisites; API documentation alone does not grant production access.

1. **Accommodation pilot:** evaluate approved accommodation partners (for example, Booking.com Demand API or Expedia Rapid) and select one based on eligibility, geographic coverage, commercial terms, inventory quality, checkout model and support.
2. **Activities pilot:** evaluate Viator and GetYourGuide partner/API programmes. Choose one first; add the second only when the initial flow works reliably.
3. **Nightlife/events:** identify ticketing and venue partners by target market. Coverage is fragmented; use direct organiser relationships where no suitable API exists.
4. **Restaurant reservations:** integrate a reservation partner only where it supports the intended markets and booking lifecycle.
5. **Flights and ground transport:** assess flight and transport suppliers separately. This category has more complex ticketing, servicing, schedule changes and refund obligations; do not promise full in-app booking until operational support is designed.
6. **Expansion:** add providers through the adapter interface, not one-off UI-specific implementations.

Initial launch should focus on one or two categories and a limited set of destinations. A reliable narrow marketplace is preferable to a broad interface full of unavailable or unbookable listings.

## Data and security design for Lovable

Database changes must be generated and applied through Lovable, in accordance with `AGENTS.md`. Do not hand-edit `drizzle/`, migrations or generated Supabase types.

Before implementation, ask Lovable to propose a schema with separate concepts for:
- provider configuration/status (no secret values in readable tables);
- normalised offers/search snapshots with expiry/freshness;
- customer trips and itinerary items;
- booking attempts and confirmed supplier bookings;
- supplier status events / webhook receipts;
- cancellation and refund records;
- optional saved/favourite offers.

Enforce RLS so customers can read only their own trips, booking records and saved items. Supplier credentials and privileged booking operations must remain server-side. Validate all supplier webhooks, signatures and idempotency. Add rate limits, audit trails, data retention rules and deletion/export handling. Never let a user-supplied price, booking status, supplier reference or membership flag become authoritative.

## Rollout gates

### Gate 0 — product and commercial readiness
- Confirm first launch destinations and categories.
- Define the free tier and the exact founding-member benefits and renewal terms.
- Apply for partner programmes and obtain written access/terms.
- Confirm legal entity, contracting party, tax/VAT treatment, consumer disclosures and customer-support responsibility.
- Decide whether Wandering Guidebook is an affiliate/referral surface, an agent/intermediary, or merchant of record for each supplier flow.

### Gate 1 — useful free product and founding membership
- Make free discovery and baseline planning useful without a subscription.
- Present a founding-member offer with accurate benefits, price, renewal and cancellation terms.
- Keep existing Premium access and payment flows working; do not create a parallel subscription system without a deliberate migration plan.
- Measure activation, conversion, retention and member benefit usage.

### Gate 2 — read-only supplier discovery
- Search one approved supplier.
- Display genuine results with supplier attribution, price currency, freshness and terms.
- Handle no results, provider outage, partial failure and expired offers.
- No booking claims or fabricated demo inventory.

### Gate 3 — booking handoff / affiliate
- Add tracked outbound links or supplier-hosted checkout.
- Track click and confirmed commission events where the partner permits it.
- Clearly tell the user when they are leaving Wandering Guidebook.
- Store an itinerary reference only when supported; do not mark it confirmed without evidence.

### Gate 4 — deeper booking integration
- Implement supplier booking API only after production approval.
- Recheck price and availability before booking.
- Implement idempotency, supplier confirmation, cancellations, refunds, webhook verification and support escalation.
- Complete end-to-end sandbox and production tests.

### Gate 5 — multi-category marketplace
- Add second and subsequent providers/categories.
- Unified trip dashboard and notifications.
- Cross-category discovery and itinerary planning.
- Operational monitoring, supplier reconciliation and customer support playbooks.
- Expand destination coverage only as supplier and operational readiness permit.

## Acceptance criteria

- A search result always identifies its source, currency, freshness and booking route.
- An unavailable provider cannot make the whole search fail; partial results are handled safely.
- Expired offers are rechecked before checkout.
- No booking is labelled confirmed without supplier confirmation.
- Duplicate requests do not create duplicate bookings.
- A customer cannot access another customer's trips or bookings.
- Supplier credentials never reach the client bundle or logs.
- Refunds, cancellations and failed/uncertain bookings have explicit states.
- Free users can use meaningful discovery features without subscribing.
- Paid benefits, introductory prices and renewal terms are accurately represented.
- Existing Premium membership, private guide content, admin roles and payment webhooks continue to pass regression tests.
- All user-facing category claims match actual enabled supplier coverage.

## Immediate next steps

1. Implement and test the free discovery and trip-planning experience.
2. Define the exact founding-member subscription benefits and pricing before wiring up a paywall.
3. Select the first launch destination(s) and first two categories based on the existing audience and partner eligibility.
4. Apply for supplier access and obtain sandbox credentials.
5. Implement read-only search for the first approved supplier, then verify the full booking lifecycle before expanding.
