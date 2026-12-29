# Elsewhere — Wandering Guidebook

Elsewhere is a travel discovery and guidebook application. Published destination guides are available free during the public beta. Guide content is editorial and should distinguish researched information from first-hand experience; prices, ratings, reviews, discounts and live availability must never be invented.

## Development

Requirements: Node.js 22 and npm.

```sh
git clone https://github.com/deanezz/wandering-guidebook.git
cd wandering-guidebook
npm install --legacy-peer-deps
npm run dev
```

## Quality checks

```sh
npm run lint
npx tsc --noEmit
npm test
npm run build
```

The GitHub Actions CI workflow runs the development route-generation build, lint, TypeScript checks, tests and production build.

## Application notes

- Public destination pages and published guides are intended to be readable without a paid membership during the beta.
- Private drafts, owner-only content and stored insider-guide text must remain protected by server-side authorization and database row-level security.
- Published guides may return the full text of section keys explicitly listed on the published post; drafts and unlisted sections remain private and must never be returned by public server functions.
- External booking, flight, activity and price features must clearly distinguish verified live results from estimates or ordinary outbound links. Do not present unavailable integrations or sample data as live inventory.
- Database schema and migration changes are managed through the connected project tooling; do not edit generated database files or migrations manually.

## Configuration

Runtime configuration is provided through the project environment and secret-management settings. Keep credentials and service-role keys out of source control; use the variable names documented by the relevant integration modules and the deployment environment.
