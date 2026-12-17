# Production Readiness Contract

Status: acceptance criteria; not a claim that every capability is already implemented.
Applies to: search, supplier results, checkout, bookings, trip workspace, saved items, flight status, account data and analytics.

## Non-negotiable truthfulness rule

Every externally sourced travel fact must carry provenance and freshness metadata. The UI must never imply that a result is live, available, bookable, confirmed or tracked unless the relevant provider actually returned that state.

Use explicit states:
- `live`: provider response received and validated; show provider/source and checked-at time.
- `stale`: a previously valid response is outside its provider-specific freshness window; label it stale and do not present it as current availability.
- `unavailable`: provider timed out, rejected the request, returned no inventory, or cannot verify the state. Explain that the information could not be confirmed.
- `demo`: synthetic/sample content for previews only; visibly labelled and excluded from checkout, booking and conversion reporting.
- `pending`: a booking or payment operation was initiated but has not been confirmed by the authoritative provider/webhook.

Never silently fall back from live to demo data. A provider outage must produce an unavailable/error state, not fabricated inventory.

## 1. Reliable UI states and recovery

- Every asynchronous route and component has loading, success, empty, partial-result, stale, and error states as applicable.
- Loading states prevent duplicate submissions and communicate the operation in progress.
- Empty states distinguish a valid zero-result search from a failed search.
- Errors are actionable, safe to display, and include retry where retry is safe.
- Use bounded timeouts, cancellation on abandoned requests, idempotency keys for mutations, and bounded retries with backoff only for transient failures.
- Preserve user-entered search criteria after errors. Do not discard a checkout or booking reference during refresh.
- Partial supplier failures are isolated: successful suppliers remain visible while failed suppliers are explicitly identified.
- Log correlation IDs and diagnostic details server-side; never expose secrets, stack traces, tokens, or private provider payloads in browser messages.

Acceptance: automated tests cover loading, empty, partial, stale, timeout, provider error, retry, duplicate-submit and abandoned-request behavior.

## 2. Authentication, authorization and private data

- Use the project's managed authentication; enforce authorization on the server for every private read and mutation.
- Apply least privilege and row-level security to profiles, saved items, itineraries, checkout sessions, orders, booking records and documents.
- A user can read or mutate only their own records, except explicitly authorized administrative/support workflows.
- Never trust a browser-supplied user ID, role, membership, booking owner, payment status or supplier confirmation.
- Keep provider credentials, payment secrets, webhook secrets and privileged database keys server-side in managed secrets.
- Verify webhook signatures, enforce idempotency, validate event environment, and reconcile payment and supplier booking states independently.
- Do not mark a booking confirmed from a redirect, client callback, optimistic UI update or payment success alone. Require authoritative supplier confirmation and persist its reference.
- Protect sensitive booking documents and personal data with private storage, short-lived signed URLs, access checks and retention rules.
- Minimize analytics payloads; do not send names, email addresses, passport details, payment details, full booking references or other unnecessary personal data to analytics.

Acceptance: security tests verify cross-user access is denied for every private resource and that client-side role/status tampering cannot grant access or confirm a booking.

## 3. Search and booking funnel analytics

Capture privacy-conscious, structured events for:
- search_started, search_submitted, search_results_loaded, search_results_empty, search_provider_failed;
- result_viewed, result_selected, itinerary_saved;
- checkout_started, passenger_or_guest_details_submitted, payment_attempted, payment_failed;
- supplier_booking_requested, supplier_booking_pending, supplier_booking_confirmed, supplier_booking_failed, booking_cancelled.

Each event should include a random session/correlation ID, event timestamp, locale, display currency, product category, supplier ID where applicable, outcome/error category and funnel step. Do not include direct identifiers or sensitive travel document/payment data.

- Define funnel denominators and conversion windows consistently.
- Distinguish user abandonment from technical failure, provider failure, payment rejection and successful completion.
- Record consent and respect applicable analytics/privacy choices.
- Provide dashboards by funnel step, supplier, locale, currency, device class and error category with minimum cohort thresholds where needed.
- Do not count demo traffic as real supplier conversion.

Acceptance: test events can reconstruct an anonymized search-to-booking funnel and identify the step and reason for drop-off without exposing personal data.

## 4. Multi-language and multi-currency

- Centralize all user-facing strings in translation resources; no hard-coded page-level strings in supported locales.
- Locale controls language, date/time, number formatting and plural rules. Store canonical timestamps in UTC and render in the user's selected time zone.
- Store money as integer minor units plus ISO 4217 currency code; never use floating-point arithmetic for financial amounts.
- Keep supplier transaction currency, user display currency, and settlement currency distinct.
- If currency conversion is shown, retain the source amount/currency, converted amount/currency, rate source and rate timestamp. Clearly label indicative conversions; checkout must use the supplier/payment processor's actual payable amount and currency.
- Never imply that changing display currency changes the supplier's charge currency.
- Preserve locale and currency through search, saved trips, checkout, confirmation and receipts.

Acceptance: locale/currency tests cover formatting, rounding, zero/three-decimal currencies, daylight-saving transitions, language switching and supplier currencies different from display currency.

## 5. Consistent checkout and supplier attribution

- Use a shared checkout state machine and common summary/confirmation/error patterns across suppliers.
- Every offer carries supplier ID, offer ID, source URL/reference, retrieval time, price currency, fare/rate conditions, cancellation terms and attribution metadata.
- Preserve affiliate/campaign/sub-ID attribution across redirects and callbacks where permitted by supplier terms.
- Clearly identify the merchant of record and the party responsible for fulfilment/support before payment.
- Revalidate price and availability immediately before booking where the provider supports it; surface changes and require user acceptance before proceeding.
- Store booking lifecycle states separately from payment lifecycle states: initiated, pending, confirmed, failed, cancelled, refunded/partially refunded as applicable.
- A handoff to a supplier is not a completed booking. A payment authorization is not a supplier confirmation.
- Persist supplier booking references and provider response timestamps; deduplicate webhook and callback processing.

Acceptance: supplier-specific checkout paths produce consistent user-visible states and retain auditable supplier/offer/attribution references end to end.

## 6. Real provider integrations and freshness

- Live prices, inventory, availability, booking confirmation and flight status must come from documented provider APIs, approved feeds or authoritative supplier responses.
- Record provider name, provider request/reference ID, checked-at timestamp, currency, response status and freshness/expiry metadata for every live result.
- Respect provider caching, rate limits, attribution and display terms. Do not scrape or infer live status where prohibited or unsupported.
- Flight status must be sourced from an actual flight-data provider and include its last-updated time; a link to an airline or airport is not live tracking.
- Booking confirmation must come from the booking supplier's authoritative confirmation response or verified webhook.
- If no provider is connected, show “Not connected” / “Live data unavailable” and offer a clearly described external handoff only when a valid supplier URL exists.
- Keep demo fixtures isolated from production code paths and analytics. Production checkout must reject demo offers.
- Never invent provider names, response timestamps, offer IDs, prices, booking references or statuses.

Acceptance: integration tests use provider sandbox credentials or recorded, clearly marked test fixtures; production smoke tests verify source provenance and fail closed when credentials or provider responses are absent.

## 7. Operational readiness and release gates

- Add unit, integration, authorization, accessibility and end-to-end tests for the above acceptance criteria.
- CI must run lint, tests and production build on pull requests.
- Add structured server logs, error monitoring, provider latency/error metrics and alerts for elevated failure rates.
- Document provider credentials/setup, webhook configuration, data retention, incident response and rollback.
- Feature flags must default off until the provider, security, privacy and operational checks pass.
- A release cannot be described as production-ready merely because the UI renders or a deployment succeeds.

## Implementation constraints for this repository

- Follow `AGENTS.md`: database schema and migrations are managed through Lovable; do not hand-edit `supabase/migrations/` or `drizzle/`.
- Keep secrets in managed environment settings, never in Git.
- Verify managed database RLS/storage policies against the actual deployed schema before enabling private bookings or documents.
- Do not merge or deploy based solely on documentation. Each feature must be implemented, tested, and independently verified against the acceptance criteria above.
