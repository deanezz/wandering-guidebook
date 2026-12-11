ALTER TABLE public.travel_post_booking_details ADD COLUMN sections jsonb NOT NULL DEFAULT '{}'::jsonb;
UPDATE public.travel_post_booking_details SET sections = jsonb_build_object('booking', jsonb_build_object('text', details, 'source', 'personal')) WHERE details <> '';
COMMENT ON COLUMN public.travel_post_booking_details.details IS 'DEPRECATED: replaced by sections';
COMMENT ON COLUMN public.travel_post_booking_details.stays IS 'DEPRECATED: replaced by sections';
COMMENT ON COLUMN public.travel_post_booking_details.transport IS 'DEPRECATED: replaced by sections';
COMMENT ON COLUMN public.travel_post_booking_details.tickets IS 'DEPRECATED: replaced by sections';
COMMENT ON COLUMN public.travel_post_booking_details.nightlife IS 'DEPRECATED: replaced by sections';
COMMENT ON COLUMN public.travel_post_booking_details.food IS 'DEPRECATED: replaced by sections';
COMMENT ON COLUMN public.travel_post_booking_details.itinerary IS 'DEPRECATED: replaced by sections';
COMMENT ON COLUMN public.travel_post_booking_details.tips IS 'DEPRECATED: replaced by sections';

CREATE TABLE public.club_picks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('stay','activity','nightlife')),
  country text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  tags text[] NOT NULL DEFAULT '{}',
  name text NOT NULL,
  area text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  price numeric,
  currency text NOT NULL DEFAULT 'EUR',
  price_estimated boolean NOT NULL DEFAULT true,
  rating numeric CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
  source text NOT NULL DEFAULT 'researched' CHECK (source IN ('personal','researched')),
  experience text NOT NULL DEFAULT '',
  provider text NOT NULL DEFAULT '',
  booking_url text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX club_picks_listing_idx ON public.club_picks (kind, published, country, city);
CREATE INDEX club_picks_owner_idx ON public.club_picks (owner_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.club_picks TO authenticated;
GRANT ALL ON public.club_picks TO service_role;
ALTER TABLE public.club_picks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads picks" ON public.club_picks FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner adds picks" ON public.club_picks FOR INSERT TO authenticated WITH CHECK (owner_id = (SELECT auth.uid()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner edits picks" ON public.club_picks FOR UPDATE TO authenticated USING (owner_id = (SELECT auth.uid()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK (owner_id = (SELECT auth.uid()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner removes picks" ON public.club_picks FOR DELETE TO authenticated USING (owner_id = (SELECT auth.uid()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE FUNCTION public.club_pick_counts()
RETURNS TABLE (kind text, country text, city text, category text, picks bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT p.kind, p.country, p.city, p.category, count(*) FROM public.club_picks p WHERE p.published GROUP BY 1, 2, 3, 4 $$;
REVOKE EXECUTE ON FUNCTION public.club_pick_counts() FROM public;
GRANT EXECUTE ON FUNCTION public.club_pick_counts() TO anon, authenticated, service_role;