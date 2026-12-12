# Elsewhere for the App Store and Google Play

## Goal
Reuse the existing travel platform, its visual identity, and Lovable Cloud for iOS and Android. Prepare the website here; create, sign, test, and submit a Capacitor mobile shell outside Lovable. Do not rebuild the platform or introduce a second backend.

This project cannot add a native mobile project directly. Approval of this plan authorizes preparation of the existing platform, not a claim that store binaries can be produced or submitted within Lovable.

## Confirmed starting point
- The project uses React and TanStack Start with server-rendered pages and server functions.
- Google and Lovable sign-in are implemented through the existing sign-in integration.
- Payment code uses Paddle, with monthly and lifetime plans. The code presents €9.99 monthly and €49.99 lifetime; charged amounts come from the payment provider. The annual price remains undecided.
- Refund wording in the shared checkout rules is empty.
- The project is not published, and no custom domain is configured according to the supplied project setup.
- The package list contains no Capacitor dependency. The earlier search found no app manifest or service-worker registration.
- No fresh build-check entry was available during this review; the previous My Account and checkout work must be verified before release.

## Implementation order

### 1. Establish a verified web baseline
- Check the current My Account, saved places, sign-in, membership checkout, and payment confirmation journeys.
- Resolve build or runtime errors discovered during those checks without replacing working functionality.
- Confirm signed-in users can access only their own account and orders and that membership still depends on verified payment events.
- Preserve the existing design, Google and Lovable options, and all working public pages.

### 2. Prepare the shared interface for phone use
- Audit destination discovery, guide tabs, saved lists, My Account, and checkout at phone sizes.
- Make targeted improvements for touch controls, keyboard visibility, safe screen edges, readable cards, and clear loading/error states.
- Include useful phone navigation for exploring, saved places, and account access, reusing existing pages rather than adding dummy screens.
- Maintain desktop navigation and shareable destination links.
- Do not add offline caching, web-push notifications, or home-screen installation support as substitutes for store distribution.

### 3. Define and prepare the external Capacitor shell
- Publish the verified web platform to a stable HTTPS address after owner approval.
- Outside Lovable, create an iOS/Android Capacitor project using that address, with a restricted navigation allowlist.
- Validate the hosted-app approach against Capacitor release guidance before committing to the shell. Do not treat TanStack server output as a static mobile bundle.
- Keep server functions, payment verification, private media, and all persistent data in the existing Lovable Cloud platform.
- Configure app identity, launch presentation, icons, Android back navigation, external browser links, and recovery when the network is unavailable.
- Provide an external packaging handoff with the platform-side changes and exact setup/checklist details once validated. A native toolchain, signing credentials, and developer accounts are required outside this project.

### 4. Verify mobile sign-in and account lifecycle
- Keep Google and Lovable sign-in; test both through the system browser and return into the app using verified callback links.
- Validate session handling on cold launch, return from the browser, sign-out, and expired sessions. Never put credentials in app links.
- Evaluate Apple's login-services requirement against the actual offered methods. If another qualifying option is necessary, obtain owner approval before adding it; do not promise the existing two options alone will satisfy review.
- Verify account-deletion requirements for both stores and implement a secure deletion/request flow as needed, including the treatment of records that must legally be retained.

### 5. Separate mobile digital purchases from web checkout
- Keep the existing web checkout unchanged unless a separately approved payment change is needed.
- Do not embed the existing Paddle checkout for digital Premium purchases in the store app by default.
- Validate Apple and Google purchase requirements for intended launch regions and any applicable exceptions or programs.
- Default to native store purchases for digital Premium access where required. Configure recurring and lifetime products externally, verify receipts/events server-side, and map those verified entitlements into the existing membership access check.
- Support restore purchases, subscription management, expiry, refunds, and duplicate-event protection. Do not let the app grant membership itself.
- Keep travel-service payments separate from digital membership and never describe a payment as a supplier-confirmed reservation.
- Add only the minimum additive membership fields or mapping records required after checking the real schema and access policies. No duplicate membership system and no annual product before its price is approved.

### 6. Complete store readiness
- Obtain the owner's legal name, approved privacy and refund terms, support contact, final app name/icon, and launch regions.
- Audit data collection and prepare accurate Apple privacy disclosures and Google Data Safety answers.
- Replace or exclude illustrative content and unfinished journeys from the submitted app; do not claim unconnected booking features work.
- Demonstrate useful travel discovery, guides, saved places, and account functionality rather than a bare website wrapper; assess Apple's minimum-functionality requirement.
- Prepare store descriptions, screenshots, review instructions, and reviewer access where needed.

### 7. Test and submit outside Lovable
- Check shared pages here on desktop and phone layouts.
- Test the packaged app externally on real iOS and Android devices, including OAuth return, deep links, Android back, keyboard, poor network, and relaunch.
- Test digital purchases, restore, cancellation, refunds, and entitlement reconciliation in the stores' sandbox/testing environments before production activation.
- Use TestFlight and Google Play testing tracks and satisfy any account-specific testing requirements shown by the stores.
- Submit signed releases through the owner's developer accounts. Submission and store approval are separate from publishing the web platform and cannot be guaranteed.

## Technical architecture

```text
Existing Elsewhere web platform
    ├── Desktop and mobile browser
    └── External Capacitor iOS / Android shell
                  │
          Existing authenticated server functions
                  │
             Lovable Cloud
             ├── Travel content and saved items
             ├── Profiles and existing membership records
             └── Verified payment / store entitlement events
```

- Preserve TanStack routes and the shared root layout.
- Keep phone styles in the existing semantic design system.
- Use a constrained app-shell integration boundary, not broad user-agent checks, for native browser returns and purchase entry points.
- Restrict native navigation to the app; open unrelated supplier links in the system browser.
- Verify each store's signed notifications and purchase evidence on the server before changing access. Keep web and store subscriptions distinguishable for management and cancellation.
- Recheck the actual schema, grants, and RLS before proposing any membership migration. No schema change is approved merely because mobile packaging is planned.

## Dependencies and approval gates
- A stable published website address and explicit approval to publish.
- Owner-controlled Apple Developer and Google Play accounts, external native development/signing tools, and access to test devices.
- Owner-provided legal/support information and final store branding.
- An approved store-compliant Premium purchase strategy and any necessary additional sign-in method.
- Successful external device and sandbox purchase tests before claiming the store app is ready.

## Acceptance criteria
- The existing platform remains functional and visually consistent.
- The app uses the same Cloud data, accounts, saved places, and verified membership access.
- Google and Lovable sign-in work in the packaged apps, with any additional required method approved first.
- No arbitrary browser or mobile input can grant Premium access.
- Digital purchase handling complies with applicable store rules and is tested, including restore and refund outcomes.
- No fabricated content, booking availability, purchase confirmation, or offline claims.
- The external handoff clearly separates what is finished here from native packaging, testing, and submission work still required.

## References
- Lovable mobile distribution: https://docs.lovable.dev/features/publish#can-i-publish-my-project-as-a-native-ios-or-android-app-to-the-app-store-or-play-store
- Apple review requirements, including payments, minimum functionality, login services, and privacy: https://developer.apple.com/app-store/review/guidelines/
- Apple subscriptions: https://developer.apple.com/app-store/subscriptions/
- Google Play payments: https://support.google.com/googleplay/android-developer/answer/10281818?hl=en
