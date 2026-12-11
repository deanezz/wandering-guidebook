<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Travel journal architecture
- Keep the public journal routes in TanStack Router, with shared header and footer in the root layout, so every story is directly shareable.
- Keep visual colors and typography in semantic tokens in src/styles.css, so the editorial design stays consistent.
- Store owner-written posts in Lovable Cloud travel_posts and enforce admin membership through protected user_roles and RLS, so private drafts cannot leak.
- Assign the owner role only from verified email in the database lifecycle trigger, never from browser input, so publishing access cannot be self-granted.
- Keep uploaded photos and videos in a private storage bucket; sign only published media for public reads, so draft media stays private.
- Treat the fixed sample journal as illustrative content, clearly label it, and show actual published posts instead once available.
- Batch storage signing and bound public collection reads, so a growing journal does not exhaust Worker memory or outbound connections.
- Keep members-only booking details in their own table, never on travel_posts, and return them only from a signed-in server function that verifies ownership or membership, so paid content never reaches non-members.
- Record memberships only from the signature-verified payment webhook, and derive the payment environment from the build-time client token on both server and browser, so access cannot be self-granted or cross test and live.
- Keep the access rule itself in the pure src/lib/membership.ts, so who counts as a member is unit-tested in one place.
- Run price comparisons only in a signed-in server function that verifies membership or ownership before any web lookup, and keep the access, date and offer-cleaning rules in the pure src/lib/price-search.ts, so paid searches cannot be run by non-members and the rules stay unit-tested.
- Read each price source independently and return a failed flag per source, so one blocked site never hides the others' prices.
- Keep every kind of club recommendation (stays, activities, nightlife, hidden gems, tourist traps) in club_picks, described by a per-kind config in src/lib/picks.ts, so a new recommendation section is a new kind plus a thin route, not a new table or page.
- Return Premium recommendations only from a signed-in server function after the membership check; show non-members only rows marked as free preview (anon policy) and counts from club_pick_counts, so paid recommendations never reach the browser of a non-member.
- Store insider-guide sections as keyed entries defined in src/lib/guide-sections.ts, apart from travel_posts, with only the section keys on the post for previews, so new guide sections need no schema change and their text stays members-only.
- Keep countries in club_countries and their cities, islands and regions in destinations (foreign key, delete restricted); attach content to a destination instead of retyping country or city names, so destination information is stored once and nothing is lost by removing a parent.
- Never seed or generate prices, ratings, reviews, discounts or personal experiences; show a price only as entered, with its estimate marker, and label every recommendation as personal or researched.
- Keep flight link building, date rules and result cleaning in the pure src/lib/flights.ts; booking-site links are free and carry no prices, while live flight prices and day estimates come only from the membership-checked server function, so no flight price is ever generated and paid lookups stay members-only.
- Read every price page fresh (no cached copy) and return when it was read, labelling each figure as a live search result or an estimate, so stale or indicative prices are never presented as live.
- In storage.objects policies, write the object's name as objects.name inside subqueries, because a table with its own name column silently shadows it and the policy never matches.
- Keep subscriptions, lifetime_memberships and user_roles without INSERT/UPDATE/DELETE grants for anon and authenticated, and keep has_role answering only for the caller's own id, so membership and admin rights cannot be written or probed from a browser.
- Sign media links with MEDIA_LINK_SECONDS and accept only plain names (PLAIN_WORDS) in text that reaches a web lookup prompt, so unpublished media expires quickly and search text cannot carry instructions.
