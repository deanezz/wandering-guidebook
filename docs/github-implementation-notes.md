# GitHub implementation notes

This change is intentionally limited to application code and tests. It does not alter Lovable-managed database schemas, migrations, secrets, payment settings, production data, or deployment configuration.

## Implemented in this commit

- Duffel flight responses now identify whether the configured token is a test/sandbox token or a live token. The flight results UI labels sandbox data as test data instead of presenting it as a live supplier response.
- Flight offers with an expired or invalid supplied expiry timestamp are hidden from the results UI. The page explains when returned offers have expired and asks the traveler to search again.
- Missing Duffel configuration now produces a visitor-safe unavailable message rather than exposing the internal secret name or setup location.
- Price comparison sources now carry optional status, retrieval timestamp, and price-basis metadata. Scraped public-page prices are described as observed listings, Duffel Stays results as supplier quotes, and Viator amounts as advertised from-prices. These are not represented as confirmed availability or bookable reservations.
- Missing Viator credentials are represented as not_configured, distinct from provider/network failures.
- Added unit coverage for flight-offer expiry handling.

## Not implemented by this GitHub-only change

The repository's AGENTS.md explicitly reserves database/schema changes for Lovable. The following therefore remain pending a Lovable-managed database change and verification against the deployed project:

- Tightening anon/authenticated table grants and reviewing all RLS/storage policies.
- Persistent privacy-conscious funnel analytics and an admin-only conversion dashboard.
- Database-backed locale/currency preferences and end-to-end translation of all UI strings.
- A shared supplier booking state machine backed by actual supplier booking APIs and authoritative confirmation callbacks.
- End-to-end security tests against the deployed Supabase policies, plus CI verification and production smoke tests.

No supplier credentials or APIs have been fabricated. No live hotel/flight/activity booking flow has been added by this commit. GitHub commits to the connected branch are expected to sync into Lovable; this commit does not itself prove that the Lovable preview has rebuilt or that production is deployed.
