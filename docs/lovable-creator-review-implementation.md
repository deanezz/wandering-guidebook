# Lovable implementation brief: creator profiles and independent travel reviews

## Objective

Build the first functional creator and review ecosystem for Wandering Guidebook, within the existing project. Creators should be able to apply, establish profiles, publish reviews of real travel experiences and build a reputation. Travellers should discover those reviews when considering accommodation, restaurants, activities, nightlife, transport and destinations.

This is a foundation for future influencer partnerships, sponsored campaigns, affiliate commissions and worldwide promotion. It is not evidence that any creator, supplier, review or booking integration is already live.

## 1. Inspect the existing project first

Before changing anything:

- Inspect existing authentication, user profiles, roles, database tables, RLS policies, storage and publishing system.
- Identify existing tables or policies that could conflict.
- Preserve Premium memberships, lifetime memberships, Paddle checkout, payment webhooks, private guide sections, user roles and private media.
- Do not repurpose `travel_posts` or `travel_post_booking_details` for reviews. The latter stores protected Premium guide sections.
- Do not manually overwrite generated files or edit migrations outside the supported Lovable workflow.

## 2. Database and permissions

Create dedicated Lovable-managed database structures for:

- `creator_profiles`: authenticated user link, display name, biography, languages, travel regions, categories, social links and application status.
- `review_targets`: real hotels, restaurants, destinations, events, activities and transport services, with canonical identity and destination association.
- `reviews`: author, target, rating where appropriate, title, written review, experience date, media references, disclosure flags and moderation status.
- `review_evidence`: private evidence of first-hand experience or booking, with verification status and audit metadata.
- `creator_referrals`: tracked referrals, eligible commissions, currency, reconciliation status and audit metadata. Initially this is a record-keeping foundation, not a live payout system.

Use appropriate foreign keys, indexes, uniqueness constraints and RLS. Confirm target identity and category requirements before applying the schema.

Security requirements:

- Users can create and edit only their own creator profiles and submissions.
- Creators cannot approve themselves or verify their own bookings.
- Only authorised administrators can approve creators, moderate reviews and verify evidence.
- Public visitors can see only approved creator profiles and published reviews.
- Private booking references and verification evidence must never be publicly exposed.
- Add server-side validation, rate limiting and anti-spam protections where supported.
- Do not grant users permission to modify their own admin roles.
- Creators can see only their own referral records; advertisers must not see identifiable traveller data.

## 3. Creator experience

Build:

- Creator application page.
- Public creator profile page.
- Creator dashboard.
- Social media links and channel information.
- Review submission and editing.
- Review publication/moderation status.
- Clear explanation of creator programme rules and editorial standards.

A creator must be able to review individual businesses and experiences, not only write destination guides.

Do not claim social channel ownership is verified unless an actual verification method has been implemented.

## 4. Review experience

Support reviews for:

- Hotels and accommodation.
- Restaurants.
- Nightclubs, beach clubs and events.
- Tours and activities.
- Airlines and transport.
- Destinations and attractions.

Each review should support relevant category-specific fields, photos or video where supported, experience date and rating where appropriate.

Show distinct trust and commercial labels:

- First-hand experience declared.
- Booking verified.
- Sponsored.
- Complimentary experience.
- Affiliate commission.
- Community review.

These labels are independent. Never label a booking verified without evidence. Clearly distinguish creator-declared experience from platform-verified evidence.

## 5. Editorial independence

This is essential:

- Never sell positive ratings.
- Never suppress honest negative reviews merely because a business paid for advertising.
- Sponsored content must be visibly labelled.
- Affiliate relationships must be disclosed.
- Paid placements must remain separate from organic ratings and ranking.
- Provide moderation reasons, correction and appeal processes.
- Compensation must never depend on a positive review.

## 6. Marketplace integration

Connect approved reviews to the relevant destination and category pages.

A hotel review should be discoverable when someone explores accommodation. A restaurant review should appear in restaurant discovery. Apply the same principle to activities, nightlife, transport and other categories.

Do not create fake reviews, fake influencers, invented ratings or fabricated booking counts. If there is no approved content, show an honest empty state.

## 7. Testing and completion

Test:

- Different users cannot edit each other's profiles or reviews.
- Creators cannot approve themselves or self-verify bookings.
- Private evidence remains private.
- Only approved reviews appear publicly.
- Sponsored and affiliate disclosures are visible.
- Existing Premium and payment functionality remains unchanged.
- Mobile and desktop layouts work.
- Typecheck, lint, unit tests and production build pass.

Include tests for RLS and server-side ownership checks, not only UI visibility.

## 8. Report back

When finished, provide:

1. Database tables and RLS policies created.
2. Pages and functionality implemented.
3. Tests and build results.
4. Remaining limitations.
5. External integrations or credentials still required.

Do not claim creator payouts, social media verification, supplier bookings or live inventory work unless they have actually been integrated and tested.

Implement this in the existing connected GitHub branch and preserve project history. Keep the pull request draft until Lovable implementation, validation and review are complete.
