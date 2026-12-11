ALTER TABLE public.club_countries
  ADD COLUMN country_code text NOT NULL DEFAULT '',
  ADD COLUMN cover_image text NOT NULL DEFAULT '',
  ADD COLUMN flag text NOT NULL DEFAULT '';

UPDATE public.club_countries c SET country_code = v.code, flag = v.flag
FROM (VALUES
  ('portugal','PT','🇵🇹'),('spain','ES','🇪🇸'),('france','FR','🇫🇷'),('italy','IT','🇮🇹'),
  ('germany','DE','🇩🇪'),('greece','GR','🇬🇷'),('netherlands','NL','🇳🇱'),('switzerland','CH','🇨🇭'),
  ('united-kingdom','GB','🇬🇧'),('croatia','HR','🇭🇷'),('poland','PL','🇵🇱'),('belgium','BE','🇧🇪'),
  ('slovenia','SI','🇸🇮'),('slovakia','SK','🇸🇰'),('austria','AT','🇦🇹'),
  ('united-arab-emirates','AE','🇦🇪'),('usa','US','🇺🇸'),('cuba','CU','🇨🇺')
) AS v(slug, code, flag)
WHERE c.slug = v.slug AND c.country_code = '';

CREATE UNIQUE INDEX club_countries_country_code_key ON public.club_countries (country_code) WHERE country_code <> '';
COMMENT ON COLUMN public.club_countries.overview IS 'The country description shown on its page.';

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;

CREATE TABLE public.destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid NOT NULL REFERENCES public.club_countries(id) ON DELETE RESTRICT,
  slug text NOT NULL,
  name text NOT NULL,
  destination_type text NOT NULL DEFAULT 'city' CHECK (destination_type IN ('city','island','region')),
  description text NOT NULL DEFAULT '',
  cover_image text NOT NULL DEFAULT '',
  best_time_to_visit text NOT NULL DEFAULT '',
  average_daily_budget numeric CHECK (average_daily_budget IS NULL OR average_daily_budget >= 0),
  currency text NOT NULL DEFAULT 'EUR',
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (country_id, slug)
);
CREATE INDEX destinations_name_idx ON public.destinations (lower(name));
CREATE INDEX destinations_published_idx ON public.destinations (published, country_id);
CREATE TRIGGER destinations_set_updated_at BEFORE UPDATE ON public.destinations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

GRANT SELECT ON public.destinations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.destinations TO authenticated;
GRANT ALL ON public.destinations TO service_role;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public published destinations" ON public.destinations FOR SELECT TO anon
  USING (published AND country_id IN (SELECT id FROM public.club_countries WHERE published));
CREATE POLICY "Published destinations or owner" ON public.destinations FOR SELECT TO authenticated
  USING ((published AND country_id IN (SELECT id FROM public.club_countries WHERE published)) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner adds destinations" ON public.destinations FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner edits destinations" ON public.destinations FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner removes destinations" ON public.destinations FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

INSERT INTO public.destinations (country_id, slug, name, published)
SELECT c.id, s.slug, s.name, c.published
FROM public.club_countries c
CROSS JOIN LATERAL (
  SELECT btrim(city) AS name, btrim(regexp_replace(lower(btrim(city)), '[^a-z0-9]+', '-', 'g'), '-') AS slug
  FROM unnest(c.cities) AS city
) s
WHERE s.slug <> ''
ON CONFLICT (country_id, slug) DO NOTHING;

COMMENT ON COLUMN public.club_countries.cities IS 'DEPRECATED: replaced by rows in public.destinations';