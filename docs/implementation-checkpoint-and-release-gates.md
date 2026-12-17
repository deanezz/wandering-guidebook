# Implementation checkpoint — December 2026

## Scope and branch safety

- Repository: `deanezz/wandering-guidebook`
- Working branch: `travel-marketplace-foundation`
- Draft pull request: #2, targeting `main`
- Do not merge this branch or deploy it to production until the validation gates below pass.
- Keep the Lovable project and its managed database available during the independent migration.

## Source audit

The current branch contains the marketplace landing page, category navigation, creator-programme preview and product/implementation briefs. The creator page explicitly says that applications, review submissions and payouts are not live.

The current post server functions still require the `admin` role for:
- listing the writing studio's posts;
- creating or editing posts;
- publishing/unpublishing posts;
- deleting posts.

The current initial publishing migration also restricts post insert/update/delete and private `travel-media` access to the admin role. Therefore changing only the server functions or hiding controls in the UI would not enable member publishing safely: database RLS would still reject those actions, and weakening the server checks before the database policies are ready would be unsafe.

The existing `travel_post_booking_details` table is used by the application for Premium guide sections. It must not be repurposed as ordinary booking details or opened to all contributors.

## Phase 1 — member community stories

Implement only after a reviewed database change is available through the supported database workflow (Lovable-managed until the independent Supabase migration is validated).

Required database behaviour:
1. Authenticated members may create and manage only their own community stories.
2. Members may never create, promote, or edit official `guide` records.
3. Admin moderation and official guide management remain admin-only.
4. Private drafts and their media remain private to the owner and authorised admins.
5. Public visitors see published stories and only media attached to published content.
6. Premium guide sections retain their existing member/owner entitlement checks.
7. Membership, roles, Paddle checkout and webhooks remain unchanged.

Required application behaviour:
- Refactor the writing-studio server functions with explicit owner checks and server-forced `kind='story'` for non-admins.
- Keep a separate admin-only path for official guides.
- Add tests for member A/member B isolation, guide immutability, draft/media privacy and Premium-section isolation.
- Verify the corresponding RLS policies against a real test database before enabling the member UI.

## Phase 2 — creator and review foundation

Create dedicated creator profiles, review targets, reviews and private review-evidence records. Add role-gated moderation, clear first-hand/booking-verified/sponsored/complimentary/affiliate disclosures, rate limits, audit records and ownership tests. Do not invent creators, reviews, ratings or booking evidence. Do not implement payout status changes from the browser.

## Phase 3 — marketplace integrations

The current marketplace search UI is a navigation/presentation layer, not a connected supplier search engine. Integrate one approved supplier/category at a time through server-side provider adapters. Every result must identify its source, currency, total price, terms and freshness. Do not show live availability or confirmed bookings without a supplier response.

## Phase 4 — trip workspace and partner operations

Support standalone saved items as well as trips. Keep saved ideas, external bookings, pending supplier confirmations and confirmed bookings distinct. Add supplier, advertiser, creator and admin portals only with server-side role and ownership checks. Advertisers must not receive identifiable traveller histories.

## Phase 5 — independent infrastructure

Inspect the exported PostgreSQL archive before restoring anything. Restore application data selectively into the new Supabase project; do not blindly restore Supabase-managed auth/storage/system schemas. Transfer actual storage objects separately from database metadata. Keep the original Lovable backend intact until authentication, data, media, payments and production smoke tests pass.

## Release gates

- Schema and RLS review complete.
- Generated types refreshed by the supported workflow.
- Unit tests, typecheck, lint and production build pass.
- RLS tests cover multiple users and anonymous access.
- Existing Premium, lifetime membership, Paddle checkout/webhooks and private media regression tests pass.
- Mobile and desktop preview reviewed.
- Supplier integrations and commercial capabilities are accurately labelled as live, partial or not yet available.
- Draft PR reviewed before any merge or production deployment.

## Current blockers

- Lovable credits are exhausted, so Lovable-managed schema changes are not currently available.
- The database export ZIP remains on the user's Android phone and has not yet been transferred into Codespaces for inspection.
- The new Supabase project exists but has not been populated or validated.
- No supplier inventory/booking integration or creator payout integration has been confirmed.
- The latest branch commit has no reported GitHub Actions run/status in the inspected result.

Until the database export is inspected and the destination database is prepared, do not weaken the current admin checks or manually edit migrations/generated types. Continue with source review and non-destructive application/documentation work only.


## Update — 17 December 2026

- The uploaded archive is now present in the working environment as `/mnt/data/wandering-guidebook_261216.backup` (837,981 bytes). Its header identifies a PostgreSQL custom-format archive (`PGDMP`, archive format 1.16). The ZIP supplied with it contains that backup file.
- A lightweight string scan confirms archive entries for key application objects including `travel_posts`, `travel_post_booking_details`, `user_roles`, `subscriptions`, `lifetime_memberships`, `club_countries`, and `destinations`. This is not a substitute for a full archive TOC or schema/data validation.
- `pg_restore`, `psql`, Docker and Podman are not installed in the current working container. The archive has not been restored or fully inspected here.
- Added `src/lib/member-story-schema.ts` as a non-wired, strict member-input boundary. It only accepts community story categories and draft status, rejects unknown/injected editorial and Premium fields, forces server-derived owner/story/draft values, and checks media ownership.
- Added tests to `src/test/travel-publishing.test.ts` for that boundary. Tests have not been executed in this environment.
- This helper is intentionally not wired into `posts.functions.ts`: the current database/RLS schema has no moderation queue and remains admin-only. Wiring it before a reviewed database migration would either fail or create an unsafe publishing path.


## Update — 17 December 2026 (continued)

- The user has deferred the database restore. The original Lovable backend and production project remain untouched.
- The connected Supabase project `iywfqenpfjamqexjsuzs` in Frankfurt is healthy on PostgreSQL 17.12. Its `public` schema currently has zero application tables and zero views, and no recorded migrations. This is an empty destination, not a restored copy.
- The marketplace budget field was corrected to describe its currency as the listing currency rather than euros, and its example no longer implies a universal EUR price. Commit: `3a712b247806bad22dee90b8dc8ba6cf83822d99`.
- The branch remains `travel-marketplace-foundation`; PR #2 remains open, draft and unmerged. No GitHub Actions run was returned for the latest commit.
- Remaining creator/review schema, community publishing RLS, trip persistence, supplier integrations, campaign operations and payout features require the approved Lovable/database workflow and/or external supplier contracts and credentials. They are not represented as live features.
- Do not merge, deploy, cut over, alter Paddle/payment logic, or disable Lovable as part of this deferred phase.
