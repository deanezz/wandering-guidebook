# Wandering Guidebook implementation plan

Status: execution plan. Phase 1 is the current implementation scope; later phases are sequenced and are not represented as shipped.

## Repository guardrails

- Follow `AGENTS.md` and the Production Readiness Contract.
- Work through GitHub on a feature branch; preserve published history and keep commits Lovable-compatible.
- Do not hand-edit `supabase/migrations/` or `drizzle/`; schema work belongs in Lovable.
- Never commit secrets or expose privileged keys in browser code. Keep AI calls on Lovable's gateway.
- Do not fabricate live prices, inventory, flight statuses, bookings, reviews, ratings or personal experiences.
- Preserve existing TanStack routes, shared header/footer, phone navigation, auth and existing search behavior unless a later phase explicitly changes them.

## Ordered delivery plan

| Priority | Scope | Main deliverables | Release gate |
|---|---|---|---|
| 1 | Homepage and visual identity | Editorial homepage redesign, coherent semantic design tokens, responsive layouts, accessible interactions, clear sample-content disclosure, preserved navigation and routes | Build/lint/tests pass; mobile and desktop review; links and search work |
| 2 | Premium universal search | One search entry point across destinations, stays, flights, activities, restaurants and transport; typed filters, recent searches and useful empty/error states | Search results retain source, category and freshness; no fake availability |
| 3 | Live flights and tracking | Provider-backed flight offers and status, flight identifiers, last-updated time, status history and clear unavailable state | Real provider credentials/API contract, sandbox tests and production smoke test |
| 4 | Interactive trip planner | Editable day-by-day itinerary, reorderable stops, dates, notes, maps and route-time estimates; persist private trips | Server authorization/RLS and route data provenance verified |
| 5 | Hotel prices and availability | Provider-backed accommodation search, room/rate conditions, cancellation terms, availability revalidation and supplier attribution | Live supplier integration and end-to-end booking handoff tests |
| 6 | AI travel concierge | Conversational trip discovery and itinerary assistance through Lovable AI gateway; grounded suggestions and explicit uncertainty | Gateway configured; prompt injection defenses, privacy and evaluation tests |
| 7 | Universal travel wallet | Private booking/document repository, confirmation states, secure uploads and short-lived document access | RLS/storage policies, ownership tests, retention and signed URL checks |
| 8 | Personalised recommendations | Consent-aware preferences and recommendations grounded in saved/visited behavior and real content | User controls, data minimization, ranking evaluation and no sensitive inference |
| 9 | Premium user dashboard | Unified trips, bookings, saved items, wallet, alerts and membership state | Server-authorized aggregation and resilient partial loading |
| 10 | Analytics, monitoring and production security | Privacy-conscious funnel events, error/provider telemetry, alerting, security review, CI and operational runbooks | Consent, access-control tests, monitoring checks and release checklist |

## Phase 1 implementation checklist

- [ ] Replace the current generic homepage composition with a distinctive travel editorial experience.
- [ ] Establish consistent hero, typography, spacing, color and card treatments using semantic CSS tokens.
- [ ] Make the primary destination search visually prominent while retaining its existing country/destination navigation behavior.
- [ ] Improve destination, category and story discovery hierarchy.
- [ ] Keep responsive layouts and visible keyboard focus states.
- [ ] Retain truthful sample-content disclosure and avoid unsupported claims about live inventory or bookings.
- [ ] Run available lint, unit tests and production build; inspect the resulting diff and report any checks that cannot be run.

## Dependency and verification notes

- Priorities 3 and 5 require approved provider APIs and managed secrets. If no provider is connected, the product must show an honest not-connected/unavailable state rather than a simulated live result.
- Priorities 4, 7 and 9 depend on verified private-data schema and RLS. Make schema/policy changes through Lovable only.
- Priority 6 depends on Lovable AI gateway configuration and managed secrets.
- Priority 10 is cross-cutting and begins with every phase, then receives a dedicated hardening pass.
- A merged PR or successful deployment alone does not establish production readiness; report each capability and test based on evidence.
