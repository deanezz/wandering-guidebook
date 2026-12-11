# Proposed central destination database

## What I found in your project today

- **Sign-in:** Google and Lovable sign-in. Only your email (bm6483777@gmail.com) becomes administrator, set by the database itself, never by the browser. Administrator rights live in their own table (`user_roles`), apart from everything else.
- **Content stored so far:** 18 countries. No guides, stories, recommendations, members or accounts exist yet, so nothing can be lost by restructuring now.
- **Existing tables:** `club_countries`, `travel_posts` (guides and stories), `travel_post_booking_details` (members-only guide text), `club_picks` (stays, activities, nightlife, hidden gems, tourist traps), `subscriptions`, `lifetime_memberships`, `user_roles`.
- **Payments:** currently Paddle. Membership rows are written only by the verified payment notification, and each person can read only their own. Payment secrets are already kept on the server only.

## Relationships

```text
countries ──< destinations ──< travel guides      (your travel_posts, kind = guide)
                           ──< travel stories     (your travel_posts, kind = story)
                           ──< places             (your club_picks: stays, restaurants, bars, clubs, hidden gems, tourist traps)
                           ──< activities
                           ──< travel deals
                           ──< itineraries ──< itinerary items ──> place (optional)
                                                               ──> activity (optional)

accounts ──< saved items  ──> destination | place | activity | guide | itinerary
accounts ──  profile
accounts ──< membership   (subscriptions, lifetime_memberships — unchanged)
accounts ──< administrator role (user_roles — unchanged)
```

Every piece of content points to one destination, and every destination to one country, so a country or city name is stored once and never retyped.

## Table by table

| Your list | What I will do | Notes |
| --- | --- | --- |
| 1. Countries | **Reuse** `club_countries` (keeps your 18 countries) | Add `country_code`, `cover_image`, `flag`. Your `description` is the existing overview. `published` already exists. |
| 2. Destinations | **New** `destinations` | `country_id`, `name`, `destination_type` (city, island, region), `description`, `cover_image`, `best_time_to_visit`, `average_daily_budget`, `currency`, `published`. Cities already typed on a country become destinations automatically. |
| 3. Travel guides | **Reuse** `travel_posts` | Add `destination_id`, `kind` (guide or story), `author`, `introduction` (existing excerpt). Draft/published and `last_updated` already exist. |
| 4. Places | **Reuse** `club_picks` | Add `destination_id`, `address`, `latitude`, `longitude`, `website`, `verified_at`. Already has category, description, booking link, price, personal rating, personal experience, free/premium and published. |
| 5. Activities | **New** `activities` | All the fields you listed. Activities currently share the places table; that table is empty, so nothing needs moving. |
| 6. Travel deals | **New** `travel_deals` | All the fields you listed. The discount is shown only when you enter both an original and a current price, so a discount can never be made up. |
| 7. Itineraries | **New** `itineraries` | All the fields you listed. |
| 8. Itinerary items | **New** `itinerary_items` | `itinerary_id`, optional `place_id`, optional `activity_id`, `day_number`, `start_time`, `description`, `display_order`. |
| 9. Travel stories | **Reuse** `travel_posts` (kind = story) | Add `personal_rating`. Photos and videos already work through your private media storage. |
| 10. Saved items | **New** `saved_items` | `user_id`, item type, item id, saved date; one row per person per item. |
| 11. Profiles and memberships | **New** `profiles`; **reuse** `subscriptions` and `lifetime_memberships` | A profile holds only a display name and photo. Membership status is read from the existing membership tables; no payment details are ever copied onto a profile. |

All new tables get creation and update times, a draft/published state, and search indexes on destination, category and published state.

## Where I suggest differing from your list, and why

1. **Guides and stories in one table rather than two.** They share almost every field (title, text, cover, photos, videos, published state) and the editor, uploads and privacy rules for them are already built and tested. A `kind` column separates them. Two tables would duplicate all of that.
2. **Premium text kept in its own protected table, not just a `premium_only` tick.** Today the members-only parts of a guide are stored apart from the public part, and Premium places are released only after the server confirms membership. A tick on the same row would still send the text to non-members' browsers. I will keep the stronger protection and add `premium_only` on top as the label you see in the editor.
3. **Nothing is renamed or deleted.** `club_countries` and `club_picks` keep their internal names so the live pages keep working; old free-text country and city columns are marked as retired once everything reads from destinations.

## Access rules

- **Visitors (no account):** published free content only.
- **Signed-in members:** the same, plus their own profile, saved items and membership status. Premium content is released by the server after it confirms an active membership.
- **You (administrator):** add, edit, delete, publish and unpublish everything. Administrator status stays in `user_roles`, which nobody can write to from the browser.
- **Payment data:** never readable by other users; payment keys stay on the server.

## Administrator interface

One content manager: Countries → open a country → its Destinations → open a destination → tabs for Guides, Stories, Places, Activities, Deals and Itineraries, each with add, edit, delete, publish and unpublish. It replaces today's three separate editors.

## Stages

1. Countries gain the new fields; Destinations are created and filled from the cities you already listed; country pages read from them.
2. Guides, stories and places are linked to destinations; Activities table; content manager for these.
3. Deals, itineraries and itinerary items, with their editors and pages.
4. Profiles and saved items (save buttons across the site, a "Saved" page).
5. Every remaining page (stays, activities, nightlife, hidden gems, tourist traps, country pages) reads only through destinations; old text columns marked retired.

Each stage is checked before the next, and existing pages keep working throughout.

## One thing to know

You asked for Stripe. Payments are still on Paddle, because switching needs you to disconnect Paddle in the Payments dashboard first. The membership tables work the same way with either, so this does not hold up the database work.
