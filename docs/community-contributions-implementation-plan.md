# Community contributions: implementation plan

Status: preparation only. This branch intentionally does not change application code, database migrations, generated Supabase types, or the live site.

## Confirmed from the current source

- `src/lib/posts.functions.ts` checks the `admin` role in `listOwnPosts`, `savePost`, `removePost`, and `setPostStatus`. This blocks ordinary members from using the writing studio and managing their own posts.
- `drizzle/migrations/0000_travel_journal_publishing.sql` makes post INSERT/UPDATE/DELETE owner-and-admin only. Its SELECT policy also limits private drafts to owner-and-admin.
- The `travel-media` bucket policies in migration 0000 require the admin role in addition to a user-specific folder for private reads, uploads, and deletes.
- `drizzle/migrations/0001_member_booking_details.sql` and the current server code use `travel_post_booking_details` to hold separated Premium guide sections. In `src/lib/posts.functions.ts`, the data is written as `sections` and is explicitly described as Premium sections. **Do not treat this table as ordinary booking details or expose its Premium content to free users.**
- `src/lib/posts.functions.ts` derives `kind` from the category. A user must not be able to promote a story into an official guide by changing a submitted category or request payload.
- No reviews table or implemented review feature was found in the source tree/migrations inspected. A review feature therefore needs a new schema and UI, not just a permission adjustment.
- Project instructions in `AGENTS.md` explicitly require database/schema changes to be made through Lovable, not by editing `drizzle/` or generated files.

## Target permission model

### Community stories
- Any authenticated member can create a `story` (not an official guide).
- Members can read their own drafts and published stories; public visitors can read published stories.
- Members can edit, publish/unpublish, and delete only their own stories.
- A member cannot set `kind='guide'`, category `Travel guides`, or modify Premium guide fields to gain guide privileges.
- Admins retain moderation privileges across all community stories.
- Official guide creation/editing/deletion remains admin-only.

### Premium guide content
- Keep the existing separated Premium guide content private and retain its current membership/owner checks.
- Do not change Premium access, subscriptions, lifetime memberships, payment webhooks, or payment tables as part of this work.
- Do not rename the Premium sections table or repurpose it as a general booking-details table.

### User media
- An authenticated member may upload/read/delete only objects in their own `travel-media/<auth.uid()>/...` folder, subject to safe file type/size validation.
- An owner may attach only their own uploaded objects to their own story.
- Public reads remain limited to media referenced by published content; draft media must remain private.
- Admin moderation access remains available.
- Confirm whether user media is currently signed only after ownership/publication checks; do not make the bucket public.

### Reviews
- Add a dedicated reviews table after inspecting existing product requirements and UI. No reviews implementation was found in the inspected source.
- Recommended fields: id, target_type/target_id (or a concrete foreign key if reviews are for a single content type), author_id (auth.users FK), rating (bounded integer, e.g. 1–5), body (bounded text), status/moderation state, created_at, updated_at.
- Enforce author_id = auth.uid() on insert; users may update/delete only their own review; users cannot change author_id or target identity on update.
- Public visitors can read only approved/published reviews. Authors can read their own pending/rejected reviews. Admins can moderate, hide, restore, and remove reviews.
- Prevent duplicate reviews per author/target if product requirements call for one review per user per target (unique constraint).
- Add server-side validation, rate limiting/anti-spam safeguards where supported, and tests. Never fabricate ratings, review counts, or review text.

## Database work Lovable must generate and apply

1. Update `travel_posts` RLS:
   - authenticated INSERT: owner_id = auth.uid() AND kind = 'story';
   - authenticated UPDATE/DELETE: owner_id = auth.uid() AND existing row kind = 'story', with UPDATE WITH CHECK keeping owner_id = auth.uid() and kind = 'story';
   - admin policies remain for all moderation and official guides;
   - published story reads remain public; private drafts are owner-only (plus admin).
   - Ensure policies do not accidentally grant story owners permission to edit `kind='guide'` rows.
2. Update `travel_post_booking_details` policies only for the correct existing semantics. This table currently stores Premium guide sections. Keep it protected under the existing Premium entitlement rules; do not open it to all contributors. If ordinary, non-Premium booking details are a real product feature, create a separate table with explicit owner-only RLS instead.
3. Update `storage.objects` policies for the private `travel-media` bucket:
   - authenticated owners can INSERT/SELECT/DELETE only where bucket_id = 'travel-media' and first folder segment equals auth.uid();
   - public SELECT remains restricted to objects referenced by published posts/content;
   - preserve admin moderation access;
   - ensure unpublished media cannot be fetched by an anonymous visitor.
4. Create the reviews schema, RLS policies, constraints and indexes as described above, after confirming what content types are reviewable.
5. Regenerate Supabase types through the supported Lovable workflow.
6. Do not change subscriptions, lifetime_memberships, user_roles write grants, Paddle environment logic, or webhook behavior.

## Application code changes required after the DB design is approved

- Refactor `listOwnPosts` to list the signed-in user's own stories without requiring admin role; keep guide management admin-only.
- Refactor `savePost`, `removePost`, and `setPostStatus` so ordinary users can mutate only their own stories. Server-side code must force `kind='story'` for non-admins and reject attempts to submit official guide categories or Premium sections.
- Keep admin-only guide creation/editing in a separate, explicit code path.
- Keep owner checks in every mutation even though RLS also enforces them.
- Update the writing studio to show community story controls to signed-in members while hiding official-guide controls from non-admins. Do not rely on UI hiding as the security boundary.
- Confirm how destination/country creation and selection should work for non-admins. Existing `ownCountriesOptions` may be admin-only; do not silently grant edit rights to destinations or countries.
- Add review server functions and UI only after the reviews table and review target are finalized.
- Add tests for member A vs member B, admin moderation, guide immutability by members, private drafts/media, Premium section isolation, and review ownership/moderation.

## Acceptance tests

- Member A can create, edit, publish/unpublish, and delete A's story.
- Member B cannot read A's draft, mutate A's story, access A's draft media, or alter A's review.
- Member A cannot create or edit an official guide or gain Premium content by changing request fields.
- Admin can moderate stories, official guides, media, and reviews.
- Anonymous visitors can read only published stories, approved reviews, and media referenced by published content.
- Premium guide sections remain inaccessible to non-members except for the currently intended public teaser/title preview.
- Subscription, lifetime membership, orders, and payment webhook behavior remain unchanged.
- Lint, unit tests, and production build pass.

## Important sequencing

Do not merge or publish the earlier security PR or this work based solely on green CI. First have Lovable generate/apply the database changes, regenerate types, implement the application code, and pass the acceptance tests. Then re-run GitHub CI and review the live policies. This branch is a planning artifact only and does not change the deployed site.
