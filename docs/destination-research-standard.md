# Destination research standard and coverage workflow

## Scope

The authoritative scope is every published row in `public.destinations` across every published country. The app creates destination rows from each country's destination list, and the live catalogue can grow; never substitute a hand-picked list of capitals for this inventory.

## Required categories per destination

1. Transport: all applicable modes (metro, suburban/intercity rail, bus, tram, ferry, cable car/funicular, bike share, scooter/car share, airport links, walking/accessibility) plus night services, last departures and replacement buses where published.
2. City passes: transit passes and combined attraction cards, validity, inclusions, exclusions and current price.
3. Taxi: regulated taxi rules/fares and example trips where a credible source supports them.
4. Nightlife: real venues, districts, event calendars, entry/cover information and age/door rules where published.
5. Stays: neighbourhood bases and real accommodation examples, with current/dated price context.
6. Restaurants: real businesses and local food context; distinguish editorial selection from personal experience.
7. Activities: real attractions, tours, museums, beaches and bookable experiences.
8. Hidden gems: specific, verifiable places rather than generic descriptions.
9. Travel traps: evidence-backed scams, common overcharges and safety issues; distinguish official warnings from anecdotal reports.
10. Shopping: real markets, streets, malls and local brands.
11. Practical: currency, payment methods, SIM/eSIM, emergency numbers, accessibility, local rules and useful visitor services.

## Evidence contract

Every published entry must have at least one row in `destination_research_sources`. Source types are:
- `official`: government, municipal authority, tourism board, police, consumer protection or emergency service.
- `operator`: transport operator, pass issuer, venue operator or booking provider.
- `business`: the business's own page or verified business listing.
- `editorial`: reputable publication or guide with a named author/editorial policy.
- `community`: Reddit, travel forums and first-hand public reports. These are anecdotal, never silently promoted to official fact.
- `dataset`: documented open datasets such as GTFS or city fare datasets.

Confidence labels:
- `verified`: source directly supports the claim and the source/date are recorded.
- `estimate`: an explicit range or calculation with its basis and assumptions in `price_context`/details. Variable app fares must not be presented as fixed fares.
- `community`: user-reported experience; include context and do not generalize one report into a city-wide rule.

Prices are nullable. Do not fill missing price fields with guesses. Always store currency and unit for a price, and explain route, passenger class, validity, time or other assumptions. Record the date checked. Add `valid_until` for volatile prices/services where a sensible expiry is known. Mark stale entries `needs_review`; do not keep displaying them as current verified facts.

## Completion rule

A destination is complete only when all 11 categories have at least one current, published, source-backed entry. If a service or product genuinely does not exist (for example, no city-wide visitor pass), publish an explicit verified finding in that category with an authoritative source and a clear explanation. "No reliable source found" is not proof that something does not exist and remains an open research gap.

An empty category is a visible research gap, not permission to insert generic filler. A destination with any missing category is not complete. A country page must not imply all its cities are researched because one city has coverage.

## Research order

1. Query the published destination catalogue; that is the inventory to cover.
2. Start with official local/national government and operator sources.
3. Verify current prices on the issuer's own fare/pass/menu/ticket page.
4. Add reputable editorial sources for discovery/context.
5. Search Reddit and local travel forums for practical lived experience, but label it community evidence and corroborate safety or price claims before treating them as facts.
6. Add the source URLs and checked date to each entry; capture price context and validity.
7. Review all 11 category slots and mark stale entries for re-check.

## Useful structured transit sources

- GTFS Schedule and GTFS Fares standard: https://gtfs.org/getting-started/features/fares/
- Mobility Database / transit feed catalogue: https://mobilitydatabase.org/
- Transitland: https://www.transit.land/
- OECD Local Data Portal methodology (GTFS-based public transport data): https://localdataportal.oecd.org/methodology.html
- Global Transit Fare Atlas (300-city fare dataset; use its own evidence-status and source fields, and verify against local operators): https://zenodo.org/records/25298824

## Important limitations

- Ride-hailing estimates are dynamic and can vary by route, traffic, weather, time and surge. Prefer dated route examples or a live quote flow; do not invent a universal 5 km/10 km price.
- A GTFS feed proves schedule/network data, not necessarily every mode or fare product in a city.
- A business listing proves existence/location only to the extent of the listing; opening hours, menus, admission and prices need their own current evidence.
- Community anecdotes are useful for warnings and practical nuance, not definitive city-wide statistics.
- The previous seven-city static research set is a pilot only. It is not complete global coverage.
