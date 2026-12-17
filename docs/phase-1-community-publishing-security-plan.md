# Phase 1 — Community publishing: database and security implementation plan

Status: **design/audit only; not an executable migration**  
Branch: `travel-marketplace-foundation`

This document records the work required before ordinary members can publish community stories. It deliberately does not change database migrations, RLS, production permissions, or application authorization.

## Why this is gated

The current repository's `AGENTS.md` says not to edit `drizzle/` or `supabase/migrations/` while Lovable manages the database. The independent Supabase project is not yet confirmed to contain a restored and validated copy of the existing schema and data. Therefore no database or authorization rollout is safe yet.

## Verified current behavior

- `src/lib/posts.functions.ts` requires the caller to have the `admin` role for `listOwnPosts`, `savePost`, `removePost`, and `setPostStatus`.
- `savePost` derives `kind` from the submitted category and currently allows the owner/editor path to save Premium section content to `travel_post_booking_details`.
- `ownsMedia` requires uploaded media paths to start with the authenticated user's ID.
- `drizzle/migrations/0000_travel_journal_publishing.sql` creates the `admin` role and admin-gated policies for journal writes.
- `drizzle/migrations/0001_member_booking_details.sql` protects Premium guide sections. That table is not a general-purpose community-post table and must not be opened to ordinary members.
- Published content is read through bounded public server functions; media URLs are signed.
- `AGENTS.md` requires role assignment through a trusted database lifecycle, keeps membership and role tables non-writable by browser clients, and requires `has_role` to answer only for the caller's own user ID.

## Security issue to resolve before rollout

The role-checking function is declared as a `SECURITY DEFINER` function and accepts a caller-supplied `_user_id`. Its implementation must enforce `_user_id = auth.uid()` (or use a no-user-id signature that checks `auth.uid()` internally) before it can safely be exposed to authenticated clients. A grant to authenticated users plus a caller-controlled user ID risks allowing role-existence probing for other accounts. Confirm the exact deployed function definition and grants on the restored target before changing it. Do not assume a source migration alone proves the live database state.

## Phase 1 target behavior

1. Signed-in members may create and edit their own **community stories**.
2. Members may save drafts and submit stories for publication, subject to a moderation state.
3. Members cannot create or promote a post to a guide, add Premium sections, or write Premium booking details.
4. Only trusted administrators/moderators may approve, reject, unpublish, or delete other users' content.
5. Authors may edit/delete their own content according to the final moderation policy; edits to published content should return it to review if material fields change.
6. Public reads return approved/published content only. Drafts, pending submissions, private media and moderation notes remain private.
7. Uploaded media must be owned by the author and validated server-side. Storage RLS must mirror the post ownership rules.
8. Admin role assignment remains trusted-server/database-only. No client-supplied role, owner ID, kind, moderation state, or Premium flag is trusted.

## Required schema and policy design

Before implementation, inspect the restored schema and existing constraints. Then design a migration with these properties:

- Add an explicit moderation status such as `pending`, `approved`, `rejected` (and retain a distinct draft state if needed). Define legal transitions and who may perform them.
- Keep the existing published public-read contract; only approved/published records are public.
- Separate author-owned community stories from owner-authored editorial guides at the authorization boundary. Prefer an explicit server-controlled post kind and database constraint over relying on a UI category.
- For authenticated insert/update, enforce `owner_id = auth.uid()`, community-story kind, no Premium sections, and allowed initial status. Updates must preserve ownership and kind.
- Restrict moderation columns and editorial guide fields from member updates. If column-level grants are needed, verify Supabase/PostgREST behavior and generated types before applying.
- Keep `travel_post_booking_details` admin/owner and membership-gated as currently designed; do not grant member insert/update/select.
- Keep `subscriptions`, `lifetime_memberships`, and `user_roles` non-writable by anon/authenticated.
- Fix and test `has_role` so authenticated callers cannot query another user's role.
- Apply matching storage policies: members can upload only under their own UUID prefix; cannot overwrite/delete another member's objects; public access only to media referenced by approved published posts. Draft and pending media remain private.
- Preserve signed URL expiry and bounded collection reads.

## Server-function changes required after the database is ready

- Split member story operations from editorial guide operations. Do not simply remove the admin check from the current `savePost` function.
- Member save input must not accept Premium sections, editorial kind, moderation state, owner ID, or arbitrary publication privileges.
- Force `kind = 'story'` server-side for member submissions. Reject guide categories for members even if the browser is modified.
- Verify ownership for every read/update/delete and verify every media object belongs to the authenticated user.
- Use a separate admin-only function for guide creation and Premium section writes.
- Add moderation actions behind an explicit admin/moderator authorization check.
- Avoid partial-save inconsistencies between the story row and Premium details; use a transaction/RPC or carefully ordered operations with compensating behavior.

## Tests required before enabling member publishing

- Anonymous users cannot read drafts, pending stories, private media, Premium sections, or moderation notes.
- Member A cannot read, edit, delete, publish, or moderate Member B's story or media.
- Member cannot self-assign admin/moderator or change owner ID, kind, status, Premium fields, or moderation fields through crafted requests.
- Member cannot write or read `travel_post_booking_details` or membership/role tables.
- Member can create a community story draft and submit it for moderation.
- Public readers see only approved/published stories.
- Rejected/pending/draft media remains inaccessible through storage and signed-link endpoints.
- Admin can approve/reject/unpublish and can continue managing editorial guides and Premium content.
- Existing payment, membership, webhook, and Premium guide tests remain green.
- Test the `has_role` function against a second user's UUID and verify it cannot disclose that user's role.

## Rollout sequence

1. Obtain and inspect the actual database export; record its archive format and contents.
2. Restore into the independent Supabase project only after confirming the target is empty and reviewing the archive TOC. Do not blindly restore Supabase-managed auth/storage/system schemas.
3. Transfer storage objects separately; database metadata is not the binary media itself.
4. Compare source and target schema, RLS, triggers, extensions, functions, bucket configuration, and row counts.
5. Apply reviewed schema/RLS changes to the independent project.
6. Implement split member/editorial server functions and tests.
7. Test with separate anonymous, member A, member B, and admin accounts.
8. Deploy to a non-production preview and validate auth, media, Premium access, payments/webhooks, and core routes.
9. Only then plan DNS/production cutover. Keep Lovable intact until rollback window closes.

## Current blockers (not silently assumed complete)

- Backup ZIP has not yet been verified in the working environment in this phase.
- The new Supabase project has not been populated and compared with the live schema.
- Storage object transfer has not been performed.
- No production cutover has been attempted.
- No CI/test result is claimed by this document.
