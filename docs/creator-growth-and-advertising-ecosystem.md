# Wandering Guidebook: creator growth and advertising ecosystem

## Strategic objective

Build distribution into the product itself. Creators, travel influencers, publishers, tourism organisations, local businesses and brands should be able to introduce travellers to useful content and services, while Wandering Guidebook earns revenue through transparent commercial relationships.

This should not become a feed full of undisclosed promotions. Creator content must remain useful, authentic, labelled and subject to quality standards.

## 1. Creator and influencer network

### Creator profiles
Allow approved creators to have a public profile containing:
- biography, languages and destinations covered;
- travel interests and specialist categories;
- published guides, itineraries, stories and videos;
- clearly disclosed commercial partnerships;
- links to their public social channels;
- audience and performance information only where lawfully supplied or authorised.

### Shoppable creator itineraries
Creators should be able to publish a complete trip or destination collection:
- stays, transport, restaurants, experiences and events;
- maps and day-by-day itineraries;
- estimated budgets with dates, currency and source labels;
- bookable offers only when connected to a real provider;
- a clear distinction between personal recommendations, gifted experiences, sponsored placements and affiliate links.

A traveller should be able to save a creator's itinerary, adapt it to their own dates and budget, and book supported elements through the marketplace or supplier.

### Creator monetisation
Potential revenue models:
- affiliate commission on eligible completed bookings;
- tracked referrals to paid memberships;
- fixed-fee sponsored guides or campaigns;
- revenue share on creator-owned digital travel products where permitted;
- performance bonuses for quality and customer satisfaction, not just clicks.

Use written creator agreements defining commission basis, attribution window, payment threshold, returns/cancellations, disclosure duties, content rights, brand safety and termination. Do not promise earnings or commissions until commercial terms are agreed.

### Creator verification and quality
- verify identity and channel ownership before granting commercial access;
- label verified identity separately from editorial quality or booking verification;
- moderate content, reviews and claims;
- detect copied content, fake engagement, undisclosed ads and referral abuse;
- provide reporting and appeals;
- prohibit fabricated experiences, fake reviews and purchased ratings.

## 2. Advertising and brand partnerships

### Native sponsored placements
Support clearly labelled placements in relevant contexts:
- destination and category pages;
- search results, separated from organic results;
- creator itineraries and guides;
- trip planning suggestions;
- newsletters and destination campaigns.

Every paid placement must be recognisable as advertising (for example, "Sponsored" or "Advertisement") and identify the advertiser where appropriate. Payment must never silently change organic ranking or editorial recommendations.

### Advertiser categories
Potential advertisers and partners include:
- airlines, accommodation groups and transport operators;
- eSIM and connectivity providers;
- luggage, travel accessories and travel technology brands;
- travel insurance providers;
- attractions, events, tourism boards and destination marketing organisations;
- restaurants and local experiences;
- travel finance and payment providers, subject to legal and compliance review.

### Campaign formats
- sponsored destination collections;
- creator-led campaigns;
- newsletter sponsorship;
- contextual display/native placements;
- seasonal and event campaigns;
- sponsored offers with clear eligibility and expiry.

Ads should be relevant and restrained. Do not interrupt checkout, obscure safety information or disguise ads as independent reviews.

## 3. Affiliate and referral infrastructure

Create a provider-neutral commercial attribution layer, separate from booking confirmation and payment processing.

Track, where consent and partner terms permit:
- campaign and creator identifiers;
- click/referral identifiers;
- eligible conversion events returned by the partner;
- commission status (pending, approved, reversed, paid);
- attribution source and window;
- currency, amount and reconciliation timestamps.

Rules:
- never treat a click as a booking or commission;
- do not mark commissions earned until the partner confirms the qualifying event;
- account for cancellations, refunds, duplicate events and chargebacks;
- support idempotent event ingestion and reconciliation;
- disclose affiliate relationships near the relevant links or recommendations;
- respect consent choices, privacy laws, platform policies and partner terms.

## 4. Creator and advertiser portal

A future portal can provide:
- onboarding and verification;
- campaign briefs and applications;
- content submission and approval;
- trackable links and campaign codes;
- performance reporting;
- commission and invoice statements;
- payment status;
- advertiser campaign setup, budgets, dates and creative approvals.

Keep advertiser and creator permissions separate. Advertisers must not gain access to customer personal data. Provide aggregate reporting with minimum audience thresholds and privacy protections.

## 5. Growth loops

### Traveller-to-creator loop
Travellers save and share useful itineraries; creators gain followers and eligible referrals; new travellers discover the platform through trusted recommendations.

### Creator-to-marketplace loop
Creators publish complete destination experiences; supported suppliers fulfil bookings; creators can earn disclosed commissions; useful content improves marketplace discovery.

### Local-business loop
Approved local businesses sponsor relevant destination content or provide bookable offers. Local partners gain visibility without being allowed to manipulate reviews or claim false availability.

### Membership loop
Free travellers discover the value of saved itineraries, planning tools and creator collections. Paid membership should unlock platform benefits, not hide basic discovery. Creator membership referrals must use transparent attribution and pricing.

## 6. Acquisition channels

Use a balanced mix rather than depending on one social network:
- creator partnerships and affiliate referrals;
- SEO destination guides and useful travel tools;
- short-form video and social content;
- email newsletters and opt-in trip reminders;
- referral programmes for travellers;
- tourism board and local business partnerships;
- paid search and social advertising;
- PR, travel communities and relevant events.

Build owned distribution (email consent, direct traffic, saved trips and community) so the business is not entirely dependent on social algorithms or paid advertising.

## 7. Measurement

Measure acquisition quality and long-term value:
- creator-attributed registrations and activated travellers;
- cost per activated traveller and paid member;
- itinerary saves, shares and return visits;
- qualified clicks and confirmed supplier conversions;
- net commission after cancellations/refunds;
- creator earnings and payout accuracy;
- advertiser renewal and campaign incrementality;
- membership conversion and retention by acquisition cohort;
- customer satisfaction, complaints and refund rates.

Do not optimise only for impressions, clicks or raw registrations. Reward relevant, trustworthy traffic and completed customer value.

## 8. Compliance, privacy and brand safety

Before launch, review applicable rules in each target market for advertising disclosures, influencer marketing, affiliate marketing, consumer protection, privacy/cookies, email marketing, competition, tax and creator payouts.

Minimum safeguards:
- prominent and understandable sponsored/affiliate labels;
- consent management for non-essential tracking;
- data minimisation, retention limits and access controls;
- no sale of identifiable traveller data to advertisers;
- no targeting based on sensitive personal data;
- clear rules for minors and family travel content;
- creator rights, music/image licences and takedown processes;
- advertiser and supplier due diligence;
- fraud detection, moderation and appeals;
- documented payout, tax and invoice processes.

## 9. Rollout

### Stage 1 — organic creator distribution
- publish creator profiles and curated creator itineraries using existing content capabilities where safe;
- use trackable outbound links only when approved by partners;
- label sponsored and affiliate content manually and consistently;
- recruit a small group of relevant creators in initial destination markets.

### Stage 2 — creator affiliate programme
- add attribution events, creator dashboard and commission ledger;
- reconcile conversions with partners;
- add payout operations only after legal, tax and payment processes are ready.

### Stage 3 — sponsored campaigns
- introduce labelled sponsored destination pages and native placements;
- launch advertiser campaign management and aggregate reporting;
- protect organic ranking and editorial independence.

### Stage 4 — open creator and advertiser ecosystem
- self-service onboarding with verification and moderation;
- campaign marketplace and creator-brand matching;
- scalable payout, fraud, analytics and compliance operations.

## 10. Technical boundaries

Suggested future modules (proposals, not existing code):
- `src/lib/creators/` — creator profiles, content permissions and verification;
- `src/lib/attribution/` — referral identifiers, attribution and conversion events;
- `src/lib/commissions/` — commission ledger and reconciliation;
- `src/lib/advertising/` — campaign, placement and disclosure models;
- server-side webhook handlers for approved partner conversion events.

Keep these separate from Premium membership entitlements and booking records. Do not create a second subscription system. Do not expose advertiser access to customer-level trip histories. Database changes must go through Lovable; do not hand-edit migrations or generated database types.

## Acceptance criteria

- Paid placements are always visibly labelled and separated from organic ranking.
- Affiliate relationships are disclosed at the point of recommendation.
- Creator identity/channel ownership is verified before payouts.
- Commission is payable only after partner-confirmed qualifying events and reconciliation.
- Refunds and cancellations reverse or adjust commissions according to contract.
- Creators cannot edit verified customer reviews or booking statuses.
- Advertisers receive no identifiable customer data.
- Tracking respects consent, privacy law and partner policies.
- Creator content rights and moderation are enforceable.
- Creator, advertising, marketplace and membership revenue are separately reportable.
