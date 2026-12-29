-- Coverage audit for every currently published city/island/region in the live catalogue.
-- Run after migration 0017_destination_research_evidence.sql.
WITH required(category, display_name) AS (
  VALUES
    ('transport','Transportation'),
    ('city_pass','City passes'),
    ('taxi','Taxis and ride-hailing'),
    ('nightlife','Nightlife'),
    ('stay','Stays and neighbourhoods'),
    ('restaurant','Restaurants and local food'),
    ('activity','Activities and attractions'),
    ('hidden_gem','Hidden gems'),
    ('travel_trap','Travel traps and safety'),
    ('shopping','Shopping'),
    ('practical','Practical information')
),
published_destinations AS (
  SELECT d.id, d.name AS destination, d.slug, c.name AS country, c.slug AS country_slug
  FROM public.destinations d
  JOIN public.club_countries c ON c.id = d.country_id
  WHERE d.published = true AND c.published = true
),
coverage AS (
  SELECT
    d.id, d.country, d.destination, d.country_slug, d.slug,
    r.category, r.display_name,
    count(e.id) FILTER (
      WHERE e.status = 'published'
        AND EXISTS (SELECT 1 FROM public.destination_research_sources s WHERE s.entry_id = e.id)
        AND (e.valid_until IS NULL OR e.valid_until >= CURRENT_DATE)
    ) AS current_sourced_entries,
    count(e.id) FILTER (WHERE e.status = 'needs_review' OR (e.valid_until IS NOT NULL AND e.valid_until < CURRENT_DATE)) AS stale_or_review_entries
  FROM published_destinations d
  CROSS JOIN required r
  LEFT JOIN public.destination_research_entries e
    ON e.destination_id = d.id AND e.category = r.category
  GROUP BY d.id, d.country, d.destination, d.country_slug, d.slug, r.category, r.display_name
)
SELECT
  country, destination, country_slug, slug,
  count(*) FILTER (WHERE current_sourced_entries > 0) AS categories_with_current_sources,
  11 AS required_categories,
  array_agg(display_name ORDER BY display_name) FILTER (WHERE current_sourced_entries = 0) AS missing_categories,
  sum(current_sourced_entries) AS current_sourced_entries,
  sum(stale_or_review_entries) AS stale_or_review_entries,
  bool_and(current_sourced_entries > 0) AS complete
FROM coverage
GROUP BY country, destination, country_slug, slug
ORDER BY complete ASC, country, destination;

-- Category totals make global coverage visible without hiding missing destinations.
WITH required(category) AS (
  VALUES ('transport'),('city_pass'),('taxi'),('nightlife'),('stay'),('restaurant'),
         ('activity'),('hidden_gem'),('travel_trap'),('shopping'),('practical')
),
destinations AS (
  SELECT d.id FROM public.destinations d
  JOIN public.club_countries c ON c.id = d.country_id
  WHERE d.published AND c.published
)
SELECT
  r.category,
  count(DISTINCT d.id) AS published_destinations,
  count(DISTINCT e.destination_id) FILTER (
    WHERE e.status = 'published'
      AND EXISTS (SELECT 1 FROM public.destination_research_sources s WHERE s.entry_id = e.id)
      AND (e.valid_until IS NULL OR e.valid_until >= CURRENT_DATE)
  ) AS destinations_with_current_sourced_content
FROM required r
CROSS JOIN destinations d
LEFT JOIN public.destination_research_entries e
  ON e.destination_id = d.id AND e.category = r.category
GROUP BY r.category
ORDER BY r.category;
