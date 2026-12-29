-- Research records are attached to the live destination catalogue, so one schema serves every city.
-- Facts are never inferred from missing fields: price and estimate metadata remain nullable.
CREATE TABLE public.destination_research_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id uuid NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN (
    'transport','city_pass','taxi','nightlife','stay','restaurant',
    'activity','hidden_gem','travel_trap','shopping','practical'
  )),
  subtype text NOT NULL DEFAULT '',
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  details text NOT NULL DEFAULT '',
  area text NOT NULL DEFAULT '',
  price_min numeric CHECK (price_min IS NULL OR price_min >= 0),
  price_max numeric CHECK (price_max IS NULL OR price_max >= 0),
  currency text,
  price_unit text NOT NULL DEFAULT '',
  price_context text NOT NULL DEFAULT '',
  confidence text NOT NULL CHECK (confidence IN ('verified','estimate','community')),
  checked_at date NOT NULL DEFAULT CURRENT_DATE,
  valid_until date,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','needs_review')),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (price_min IS NULL OR price_max IS NULL OR price_max >= price_min),
  CHECK ((price_min IS NULL AND price_max IS NULL) OR currency IS NOT NULL)
);
CREATE INDEX destination_research_destination_category_idx
  ON public.destination_research_entries(destination_id, category, status);
CREATE INDEX destination_research_review_idx
  ON public.destination_research_entries(status, valid_until, checked_at);

CREATE TABLE public.destination_research_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.destination_research_entries(id) ON DELETE CASCADE,
  source_type text NOT NULL CHECK (source_type IN ('official','operator','business','editorial','community','dataset')),
  label text NOT NULL,
  url text NOT NULL CHECK (url ~ '^https?://'),
  checked_at date NOT NULL DEFAULT CURRENT_DATE,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(entry_id, url)
);
CREATE INDEX destination_research_sources_entry_idx ON public.destination_research_sources(entry_id);

CREATE TRIGGER destination_research_entries_set_updated_at
  BEFORE UPDATE ON public.destination_research_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.destination_research_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destination_research_sources ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.destination_research_entries, public.destination_research_sources TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.destination_research_entries, public.destination_research_sources TO authenticated;
GRANT ALL ON public.destination_research_entries, public.destination_research_sources TO service_role;

CREATE POLICY "Public published destination research"
  ON public.destination_research_entries FOR SELECT TO anon
  USING (status = 'published' AND EXISTS (
    SELECT 1 FROM public.destinations d
    JOIN public.club_countries c ON c.id = d.country_id
    WHERE d.id = destination_id AND d.published AND c.published
  ));
CREATE POLICY "Published destination research or admin"
  ON public.destination_research_entries FOR SELECT TO authenticated
  USING (
    (status = 'published' AND EXISTS (
      SELECT 1 FROM public.destinations d
      JOIN public.club_countries c ON c.id = d.country_id
      WHERE d.id = destination_id AND d.published AND c.published
    )) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'))
  );
CREATE POLICY "Admins manage destination research"
  ON public.destination_research_entries FOR ALL TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Public sources for published research"
  ON public.destination_research_sources FOR SELECT TO anon
  USING (EXISTS (
    SELECT 1 FROM public.destination_research_entries e
    JOIN public.destinations d ON d.id = e.destination_id
    JOIN public.club_countries c ON c.id = d.country_id
    WHERE e.id = entry_id AND e.status = 'published' AND d.published AND c.published
  ));
CREATE POLICY "Published sources or admin"
  ON public.destination_research_sources FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.destination_research_entries e
      JOIN public.destinations d ON d.id = e.destination_id
      JOIN public.club_countries c ON c.id = d.country_id
      WHERE e.id = entry_id AND e.status = 'published' AND d.published AND c.published
    ) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'))
  );
CREATE POLICY "Admins manage destination research sources"
  ON public.destination_research_sources FOR ALL TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- Publishing is allowed only after at least one evidence URL has been attached.
-- Create as draft, add source rows, then publish; this keeps the public catalogue evidence-backed.
CREATE OR REPLACE FUNCTION public.require_destination_research_source()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $
BEGIN
  IF NEW.status = 'published'
     AND NOT EXISTS (SELECT 1 FROM public.destination_research_sources s WHERE s.entry_id = NEW.id) THEN
    RAISE EXCEPTION 'A destination research entry needs at least one source before publication';
  END IF;
  RETURN NEW;
END;
$;

CREATE TRIGGER destination_research_requires_source
  BEFORE INSERT OR UPDATE OF status ON public.destination_research_entries
  FOR EACH ROW EXECUTE FUNCTION public.require_destination_research_source();

CREATE OR REPLACE FUNCTION public.prevent_removing_last_research_source()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.destination_research_entries e
    WHERE e.id = OLD.entry_id AND e.status = 'published'
  ) AND NOT EXISTS (
    SELECT 1 FROM public.destination_research_sources s
    WHERE s.entry_id = OLD.entry_id AND s.id <> OLD.id
  ) THEN
    RAISE EXCEPTION 'A published destination research entry must retain at least one source';
  END IF;
  RETURN OLD;
END;
$;

CREATE TRIGGER destination_research_keep_source
  BEFORE DELETE ON public.destination_research_sources
  FOR EACH ROW EXECUTE FUNCTION public.prevent_removing_last_research_source();

COMMENT ON TABLE public.destination_research_entries IS
  'Evidence-backed, destination-scoped editorial records. Do not publish entries without at least one source.';
COMMENT ON COLUMN public.destination_research_entries.confidence IS
  'verified = directly supported by authoritative/source evidence; estimate = calculated or variable and explicitly explained; community = anecdotal forum/user report.';
COMMENT ON COLUMN public.destination_research_entries.valid_until IS
  'Optional expiry for volatile facts such as fares, opening hours, passes and seasonal services.';
