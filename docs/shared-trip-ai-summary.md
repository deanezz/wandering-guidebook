# Shared-trip AI summaries

The Shared trips workspace includes an on-demand catch-up summary. Owner, editor and viewer participants can request it; it never edits the trip or sends messages. No automatic generation or scheduled work is added.

## Access and data

`summarizeTrip` requires the existing bearer-auth middleware, checks the caller's trip_members row, and reads trip_items and trips using the caller-scoped Lovable Cloud client and existing member-only SELECT policies. Membership is checked again before returning generated private text. No elevated client or new access policy is used. Non-participants cannot trigger inference.

Only the trip name, shared trip notes and itinerary item planning fields enter the prompt. Participant identifiers, invitation tokens, booking records, expenses and attachments are excluded. Values are untrusted data, not instructions. Rendering is plain text. This is a planning summary, not a supplier booking or availability confirmation.

## Gateway

`@lovable.dev/ai-gateway` uses the managed server-only `LOVABLE_API_KEY`. Workspace discovery verified `openai/gpt-6-astra` on Responses; declarations are generated in `src/generated/ai-gateway`. The server consumes the SDK stream once, rejects missing completion, incomplete/refused output and filtered/error outcomes, and rechecks access. No application retry loop or timer abort is added. Failed or ambiguous calls are not replayed automatically. SDK errors log only codes, outcome and correlation IDs.

## Update scope

First request: current itinerary items and shared notes. Later requests in the same open view: rows updated after the last successful summary's server timestamp. A read boundary excludes items updated during the request; later edits appear on the next request. The source is bounded to the latest 50 updated items; the UI explicitly labels omitted older items. Each item note is bounded to 2,000 characters and shared notes to 4,000. No-new-content requests skip AI. Item deletions are not summarized because there is no deletion history. Summary text and cutoff are held only in the current view and reset on trip/account change or reopening, not persisted or shared as a stored artifact. Live edits mark the displayed summary as older than the plan; updates never trigger AI charges automatically.

## Checks

Tests cover input validation, participant denial before private reads/inference, revoked membership before output, update cutoffs, bounded input, empty/incomplete results, explicit errors, loading and duplicate-click suppression. Browser/live inference checks are recorded in the delivery message. No domain, deployment, payment or supplier-booking setting changes are needed.

A real Gateway call summarized a temporary itinerary stop and note in the workspace; the temporary trip was removed. Subsequent phone checks confirmed the workspace itself is 390px wide, with a participant-only empty-state response. The whole-page phone check still fails because the existing signed-in header extends about 9px past the viewport; it is separate from the summary panel. No second-member real browser session or published deployment was tested.
