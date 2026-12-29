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
- Keep shared-trip AI summaries on-demand in an authenticated server function using caller-scoped reads and membership checks before and after inference, so private trip text never reaches non-participants.
- Keep public pages as TanStack routes with the shared header and footer in the root layout, so every page is shareable.
- Keep phone navigation in the root layout and safe-edge styles in src/styles.css, so existing routes remain shared with desktop.
- Require a transaction reference on payment confirmation and bound each retry window; represent refunds separately, so unrelated or unconfirmed orders cannot look successful.
- Keep colors, fonts, shadows and motion in semantic tokens in src/styles.css, so the design system stays consistent.
- Store owner-written posts in Lovable Cloud travel_posts and enforce admin membership through protected user_roles and RLS, so private drafts cannot leak.
- Assign the owner role only from verified email in the database lifecycle trigger, never from browser input, so publishing access cannot be self-granted.
- Keep uploaded photos and videos in a private storage bucket; sign only published media for public reads, so draft media stays private.
- Treat the fixed sample journal as illustrative content, clearly label it, and show actual published posts instead once available.
- Batch storage signing and bound public collection reads, so a growing journal does not exhaust Worker memory or outbound connections.
- During the free beta, return guide section text only for a published post and only for keys explicitly listed in that post's premium_sections. Drafts and unlisted sections remain private; public guide pages may read only the explicitly published sections.
- Record memberships only from the signature-verified payment webhook, and derive the payment environment from the build-time client token on both server and browser, so access cannot be self-granted or cross test and live.
- Keep the access rule itself in the pure src/lib/membership.ts, so who counts as a member is unit-tested in one place.
- Keep price lookups in signed-in server functions with bounded inputs and per-provider failure reporting; during the free beta, authenticated users may use them without a paid subscription.
- Read each price source independently and return a failed flag per source, so one blocked site never hides the others' prices.
- Keep places in club_picks and activities, tickets and passes in activities, both through src/lib/picks.server.ts with per-kind config in src/lib/picks.ts, so a new section is a new kind plus a thin route.
- Keep saved items and profiles own-user-only through RLS; resolve saved recommendation IDs only from the caller's own saved rows, and return only published items attached to published destinations and countries.
- Render every destination through the one tabbed template route, so a new destination needs no new page.
- During the free beta, return all published recommendations through a public server function, limited to published rows attached to published destinations and countries; never return drafts or unpublished content. Keep owner editing behind verified admin checks and caller-scoped reads.
- Store insider-guide sections as keyed entries apart from travel_posts, with only the keys on the post; only explicitly published guide keys may be returned publicly during the free beta.
- Keep countries in club_countries and their destinations in destinations (delete restricted); attach guides, stories, places, activities, deals and itineraries by destination_id and derive place names from that join, so names are stored once.
- Never seed or generate prices, ratings, reviews, discounts or personal experiences; show a price only as entered, with its estimate marker, and label every recommendation as personal or researched.
- Keep flight links, date rules and result cleaning in the pure src/lib/flights.ts; links are free and carry no prices, live prices come only from the authenticated server function.
- Read every price page fresh (no cached copy) and return when it was read, labelling each figure as a live search result or an estimate, so stale or indicative prices are never presented as live.
- In storage.objects policies, write the object's name as objects.name inside subqueries, because a table with its own name column silently shadows it and the policy never matches.
- Keep subscriptions, lifetime_memberships and user_roles without INSERT/UPDATE/DELETE grants for anon and authenticated, and keep has_role answering only for the caller's own id, so membership and admin rights cannot be written or probed from a browser.
- Sign media links with MEDIA_LINK_SECONDS and accept only plain names (PLAIN_WORDS) in text that reaches a web lookup prompt, so unpublished media expires quickly and search text cannot carry instructions.
