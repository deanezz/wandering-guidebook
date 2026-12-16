# Lovable implementation brief: integrated travel marketplace MVP

## Objective

Turn the current Elsewhere travel journal into the first testable version of a broader travel discovery and commerce platform. The product must support a single purchase (one tour, ticket, restaurant reservation, transfer or stay) as naturally as a complete trip. It must serve a wide range of budgets, not position itself as budget-only or luxury-only.

The current GitHub branch already contains the marketplace landing page, category navigation, whole-trip and creator strategy documents, and a public creator-programme preview page. Treat these as product direction, not proof that integrations are live.

## Non-negotiable project constraints

- Read `AGENTS.md` before changing anything.
- Do not manually edit `drizzle/`, Supabase migrations, generated Supabase types, or payment/security internals.
- Generate database changes through Lovable and regenerate types through its supported workflow.
- Preserve Premium guide entitlements, subscriptions, lifetime memberships, Paddle checkout/webhooks, user roles, private guide sections and private media.
- Do not turn ordinary community posts into official guides.
- Never invent reviews, ratings, booking counts, suppliers, live prices, discounts, creator identities or confirmed bookings.
- Do not scrape supplier sites or pretend an affiliate link is a live API integration.
- Keep credentials in Lovable Secrets and server-only code.
- Do not expose identifiable customer travel histories to advertisers or creators.

## Deliverable A — creator and review foundation

Create a dedicated review system, separate from `travel_posts` and from the Premium guide-section table `travel_post_booking_details`.

Suggested entities:
1. `creator_profiles`: user_id, display_name, biography, languages, regions, categories, social links, verification status, application status, created/updated timestamps.
2. `review_targets`: target type, canonical name, destination association, supplier association where applicable, public slug, moderation status. Do not create duplicate targets for the same business/product.
3. `reviews`: author_id, target_id, title, body, rating where appropriate, visit/experience date, category-specific structured fields, media references, moderation status, disclosure flags, created/updated timestamps.
4. `review_evidence`: review_id, evidence type, provider reference or private evidence metadata, verification state, reviewer/admin audit fields. Never expose private booking references.
5. `creator_campaigns`: advertiser, creator, brief, deliverables, payment terms, disclosure requirements, approval and completion states.
6. `creator_referrals`: creator, campaign or supplier, tracked click/conversion identifiers, eligible commission, currency, status and reconciliation fields.
7. `creator_payouts`: creator, amount/currency, period, status, payment reference and audit metadata. Do not store bank credentials or card data.

Apply RLS:
- Public users can read only approved public creator profiles and published reviews.
- A creator can read/update only their own profile and submissions.
- A creator cannot self-verify, mark a booking verified, approve their own review or set their own payout status.
- Only authorised admins/moderators can approve profiles, moderate reviews and verify evidence.
- Advertisers can see only their own campaigns and aggregate campaign reporting, not private traveller profiles, booking records or itinerary histories.
- Creators see only their own referral and payout records.
- All privileged transitions must be performed server-side after role and ownership checks.
- Rate-limit submissions and add anti-spam, duplicate detection, audit logs, media type/size limits and retention/deletion handling.

Review disclosures must be distinct and mandatory where applicable:
- first-hand experience declaration and experience date;
- booking verification status, set only from approved evidence;
- sponsored/complimentary benefit declaration;
- affiliate commission disclosure;
- community/unverified status.

Never make payment conditional on a positive rating. Never sell ratings or suppress a review because it is negative. Provide moderation reasons, correction and appeal workflows.

## Deliverable B — review and creator UI

Build:
- public creator directory with filters by destination, language and travel category;
- creator profile pages with approved reviews and clear disclosure labels;
- review lists on relevant supplier/product/destination pages;
- review submission flow for authenticated, eligible contributors;
- creator application and profile management;
- admin moderation queue;
- campaign brief/application pages;
- creator referral and payout dashboard showing reconciled statuses only.

Until these tables and permissions exist, show honest empty states. Do not populate fake creators or sample reviews.

## Deliverable C — individual product discovery and booking

A customer must be able to search for one item without being forced to create a whole trip or subscribe.

Build a provider-neutral server-side model for:
- supplier identity and product identifiers;
- category, destination and dates/party constraints;
- live availability timestamp;
- total price, currency, taxes/fees and cancellation terms;
- source, checkout type and outbound link;
- expiry/freshness and explicit live vs estimate label.

Start with one approved supplier and one category. Prefer supplier-hosted checkout or approved affiliate handoff first. Only add native booking after sandbox tests, production approval, idempotency, supplier confirmation, cancellations, refunds, support escalation and webhook reconciliation are implemented.

Do not present a search form as functional until it calls a real search endpoint. Do not display a booking confirmation until the supplier confirms it.

## Deliverable D — trip workspace

Allow users to create a trip or save a standalone item without a trip. A trip can contain bookings made on Elsewhere and external itinerary entries added by the user. Keep customer data private under RLS. The itinerary must distinguish saved idea, external booking, pending supplier confirmation and confirmed booking.

## Deliverable E — marketplace and partner operations

Prepare separate role-gated portals for:
- suppliers: listing claim, verification, offers, availability and fulfilment contacts;
- advertisers: labelled campaigns, budgets, placements and aggregate results;
- creators: applications, content, disclosure, referrals and payouts;
- admins: verification, moderation, campaign approval, disputes and audit.

Advertising must be labelled and must not silently improve organic ratings or ranking. Supplier listing verification, creator identity verification and review/booking verification are different signals.

## Deliverable F — test and acceptance checklist

- A visitor can discover and follow a route to a single category without creating a trip or subscribing.
- No live availability or price appears unless returned by a connected, approved provider in the current search.
- A supplier outage is shown as unavailable/partial results, not hidden behind fabricated data.
- A user can save an idea without it being described as a booking.
- A review author cannot alter another person's review or self-verify evidence.
- A creator cannot approve their own profile, sponsored label or payout.
- Advertisers cannot see identifiable traveller data.
- Sponsored and affiliate relationships are visible on each relevant review/placement.
- Negative reviews can remain published if they meet the same moderation rules.
- Members cannot access another user's trips, reviews, media or payout data.
- Existing Premium, Paddle, roles, private guide sections and private media regression tests pass.
- Typecheck, lint, unit tests and production build pass.
- Preview is manually checked on mobile and desktop before merge.

## Required output from Lovable

Implement this in small internally coherent commits on the connected test branch. First report the schema plan and any conflicting existing tables/policies. Apply schema through Lovable, regenerate types, then implement server functions, UI, tests and preview. List any provider integration that remains blocked by missing partner approval or secrets. Do not claim completion for blocked items.
