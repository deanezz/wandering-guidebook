CREATE TABLE public.club_countries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  continent text NOT NULL DEFAULT 'Europe',
  overview text NOT NULL DEFAULT '',
  best_time text NOT NULL DEFAULT '',
  cities text[] NOT NULL DEFAULT '{}',
  styles text[] NOT NULL DEFAULT '{}',
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.club_countries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.club_countries TO authenticated;
GRANT ALL ON public.club_countries TO service_role;
ALTER TABLE public.club_countries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public published countries" ON public.club_countries FOR SELECT TO anon USING (published);
CREATE POLICY "Published countries or owner" ON public.club_countries FOR SELECT TO authenticated USING (published OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner adds countries" ON public.club_countries FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner edits countries" ON public.club_countries FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner removes countries" ON public.club_countries FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

INSERT INTO public.club_countries (slug, name, continent) VALUES
 ('portugal','Portugal','Europe'),('spain','Spain','Europe'),('france','France','Europe'),('italy','Italy','Europe'),
 ('germany','Germany','Europe'),('greece','Greece','Europe'),('netherlands','Netherlands','Europe'),('switzerland','Switzerland','Europe'),
 ('united-kingdom','United Kingdom','Europe'),('croatia','Croatia','Europe'),('poland','Poland','Europe'),('belgium','Belgium','Europe'),
 ('slovenia','Slovenia','Europe'),('slovakia','Slovakia','Europe'),('austria','Austria','Europe'),
 ('united-arab-emirates','United Arab Emirates','Asia'),('usa','USA','North America'),('cuba','Cuba','North America');