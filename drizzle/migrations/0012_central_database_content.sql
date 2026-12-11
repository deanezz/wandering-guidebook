CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- Guides and stories: attach to a destination
ALTER TABLE public.travel_posts ADD COLUMN destination_id uuid REFERENCES public.destinations(id) ON DELETE RESTRICT;
ALTER TABLE public.travel_posts ADD COLUMN kind text NOT NULL DEFAULT 'story' CHECK (kind IN ('guide','story'));
ALTER TABLE public.travel_posts ADD COLUMN author text NOT NULL DEFAULT '';
ALTER TABLE public.travel_posts ADD COLUMN personal_rating numeric CHECK (personal_rating IS NULL OR (personal_rating >= 1 AND personal_rating <= 5));
UPDATE public.travel_posts SET kind = 'guide' WHERE category = 'Travel guides';
CREATE INDEX travel_posts_destination_idx ON public.travel_posts (destination_id, status);
COMMENT ON COLUMN public.travel_posts.destination IS 'DEPRECATED: replaced by destination_id';
COMMENT ON COLUMN public.travel_posts.country IS 'DEPRECATED: replaced by destination_id';

-- Places: attach to a destination, add location and verification
ALTER TABLE public.club_picks ADD COLUMN destination_id uuid REFERENCES public.destinations(id) ON DELETE RESTRICT;
ALTER TABLE public.club_picks ADD COLUMN address text NOT NULL DEFAULT '';
ALTER TABLE public.club_picks ADD COLUMN latitude numeric CHECK (latitude IS NULL OR (latitude >= -90 AND latitude <= 90));
ALTER TABLE public.club_picks ADD COLUMN longitude numeric CHECK (longitude IS NULL OR (longitude >= -180 AND longitude <= 180));
ALTER TABLE public.club_picks ADD COLUMN website text NOT NULL DEFAULT '';
ALTER TABLE public.club_picks ADD COLUMN cover_image text NOT NULL DEFAULT '';
ALTER TABLE public.club_picks ADD COLUMN verified_at date;
ALTER TABLE public.club_picks DROP CONSTRAINT club_picks_kind_check;
ALTER TABLE public.club_picks ADD CONSTRAINT club_picks_kind_check CHECK (kind IN ('stay','restaurant','nightlife','gem','trap','transport'));
CREATE INDEX club_picks_destination_idx ON public.club_picks (destination_id, kind, published);
CREATE INDEX club_picks_name_search_idx ON public.club_picks USING gin (name extensions.gin_trgm_ops);
CREATE INDEX destinations_name_search_idx ON public.destinations USING gin (name extensions.gin_trgm_ops);
COMMENT ON COLUMN public.club_picks.country IS 'DEPRECATED: replaced by destination_id';
COMMENT ON COLUMN public.club_picks.city IS 'DEPRECATED: replaced by destination_id';

-- Activities, tickets and city passes
CREATE TABLE public.activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  destination_id uuid NOT NULL REFERENCES public.destinations(id) ON DELETE RESTRICT,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  area text NOT NULL DEFAULT '',
  duration text NOT NULL DEFAULT '',
  estimated_price numeric CHECK (estimated_price IS NULL OR estimated_price >= 0),
  currency text NOT NULL DEFAULT 'EUR',
  price_estimated boolean NOT NULL DEFAULT true,
  booking_provider text NOT NULL DEFAULT '',
  booking_url text NOT NULL DEFAULT '',
  advance_booking text NOT NULL DEFAULT '',
  pass_name text NOT NULL DEFAULT '',
  personal_rating numeric CHECK (personal_rating IS NULL OR (personal_rating >= 1 AND personal_rating <= 5)),
  source text NOT NULL DEFAULT 'researched' CHECK (source IN ('personal','researched')),
  personal_experience text NOT NULL DEFAULT '',
  cover_image text NOT NULL DEFAULT '',
  premium_only boolean NOT NULL DEFAULT true,
  verified_at date,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX activities_destination_idx ON public.activities (destination_id, published, category);
CREATE INDEX activities_name_search_idx ON public.activities USING gin (name extensions.gin_trgm_ops);
GRANT SELECT ON public.activities TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activities TO authenticated;
GRANT ALL ON public.activities TO service_role;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public free activities" ON public.activities FOR SELECT TO anon USING (published AND NOT premium_only);
CREATE POLICY "Free activities or admin" ON public.activities FOR SELECT TO authenticated USING ((published AND NOT premium_only) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin adds activities" ON public.activities FOR INSERT TO authenticated WITH CHECK (owner_id = (SELECT auth.uid()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin edits activities" ON public.activities FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin removes activities" ON public.activities FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE TRIGGER activities_set_updated_at BEFORE UPDATE ON public.activities FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Travel deals
CREATE TABLE public.travel_deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id uuid REFERENCES public.destinations(id) ON DELETE RESTRICT,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  provider text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  original_price numeric CHECK (original_price IS NULL OR original_price >= 0),
  current_price numeric CHECK (current_price IS NULL OR current_price >= 0),
  currency text NOT NULL DEFAULT 'EUR',
  discount_percent numeric GENERATED ALWAYS AS (CASE WHEN original_price > 0 AND current_price IS NOT NULL AND current_price < original_price THEN round((original_price - current_price) / original_price * 100) END) STORED,
  booking_url text NOT NULL DEFAULT '',
  cover_image text NOT NULL DEFAULT '',
  valid_from date,
  valid_until date,
  last_verified date,
  premium_only boolean NOT NULL DEFAULT true,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX travel_deals_destination_idx ON public.travel_deals (destination_id, published);
CREATE INDEX travel_deals_listing_idx ON public.travel_deals (published, category, valid_until);
GRANT SELECT ON public.travel_deals TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.travel_deals TO authenticated;
GRANT ALL ON public.travel_deals TO service_role;
ALTER TABLE public.travel_deals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public free deals" ON public.travel_deals FOR SELECT TO anon USING (published AND NOT premium_only);
CREATE POLICY "Free deals or admin" ON public.travel_deals FOR SELECT TO authenticated USING ((published AND NOT premium_only) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin adds deals" ON public.travel_deals FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin edits deals" ON public.travel_deals FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin removes deals" ON public.travel_deals FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE TRIGGER travel_deals_set_updated_at BEFORE UPDATE ON public.travel_deals FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Itineraries and their day-by-day items
CREATE TABLE public.itineraries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id uuid NOT NULL REFERENCES public.destinations(id) ON DELETE RESTRICT,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  duration_days integer NOT NULL DEFAULT 1 CHECK (duration_days BETWEEN 1 AND 60),
  estimated_budget numeric CHECK (estimated_budget IS NULL OR estimated_budget >= 0),
  currency text NOT NULL DEFAULT 'EUR',
  cover_image text NOT NULL DEFAULT '',
  premium_only boolean NOT NULL DEFAULT true,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX itineraries_destination_idx ON public.itineraries (destination_id, published);
GRANT SELECT ON public.itineraries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.itineraries TO authenticated;
GRANT ALL ON public.itineraries TO service_role;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public free itineraries" ON public.itineraries FOR SELECT TO anon USING (published AND NOT premium_only);
CREATE POLICY "Free itineraries or admin" ON public.itineraries FOR SELECT TO authenticated USING ((published AND NOT premium_only) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin adds itineraries" ON public.itineraries FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin edits itineraries" ON public.itineraries FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin removes itineraries" ON public.itineraries FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE TRIGGER itineraries_set_updated_at BEFORE UPDATE ON public.itineraries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.itinerary_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id uuid NOT NULL REFERENCES public.itineraries(id) ON DELETE CASCADE,
  place_id uuid REFERENCES public.club_picks(id) ON DELETE SET NULL,
  activity_id uuid REFERENCES public.activities(id) ON DELETE SET NULL,
  day_number integer NOT NULL DEFAULT 1 CHECK (day_number >= 1),
  start_time time,
  description text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX itinerary_items_itinerary_idx ON public.itinerary_items (itinerary_id, day_number, display_order);
CREATE INDEX itinerary_items_place_idx ON public.itinerary_items (place_id);
CREATE INDEX itinerary_items_activity_idx ON public.itinerary_items (activity_id);
GRANT SELECT ON public.itinerary_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.itinerary_items TO authenticated;
GRANT ALL ON public.itinerary_items TO service_role;
ALTER TABLE public.itinerary_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public free itinerary items" ON public.itinerary_items FOR SELECT TO anon USING (itinerary_id IN (SELECT i.id FROM public.itineraries i WHERE i.published AND NOT i.premium_only));
CREATE POLICY "Free itinerary items or admin" ON public.itinerary_items FOR SELECT TO authenticated USING (itinerary_id IN (SELECT i.id FROM public.itineraries i WHERE i.published AND NOT i.premium_only) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin adds itinerary items" ON public.itinerary_items FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin edits itinerary items" ON public.itinerary_items FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin removes itinerary items" ON public.itinerary_items FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE TRIGGER itinerary_items_set_updated_at BEFORE UPDATE ON public.itinerary_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Media library (administrator only)
CREATE TABLE public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  path text NOT NULL UNIQUE,
  media_type text NOT NULL DEFAULT 'image' CHECK (media_type IN ('image','video')),
  title text NOT NULL DEFAULT '',
  alt_text text NOT NULL DEFAULT '',
  destination_id uuid REFERENCES public.destinations(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX media_assets_destination_idx ON public.media_assets (destination_id);
CREATE INDEX media_assets_owner_idx ON public.media_assets (owner_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_assets TO authenticated;
GRANT ALL ON public.media_assets TO service_role;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin reads media" ON public.media_assets FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin adds media" ON public.media_assets FOR INSERT TO authenticated WITH CHECK (owner_id = (SELECT auth.uid()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin edits media" ON public.media_assets FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admin removes media" ON public.media_assets FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE TRIGGER media_assets_set_updated_at BEFORE UPDATE ON public.media_assets FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Profiles: only a display name and photo; never payment data
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  avatar_path text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own profile" ON public.profiles FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
CREATE POLICY "Create own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (SELECT auth.uid()));
CREATE POLICY "Edit own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = (SELECT auth.uid())) WITH CHECK (id = (SELECT auth.uid()));
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Saved destinations and recommendations
CREATE TABLE public.saved_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  item_type text NOT NULL CHECK (item_type IN ('destination','place','activity','guide','itinerary','deal')),
  item_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_type, item_id)
);
CREATE INDEX saved_items_user_idx ON public.saved_items (user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.saved_items TO authenticated;
GRANT ALL ON public.saved_items TO service_role;
ALTER TABLE public.saved_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own saved items" ON public.saved_items FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Save for myself" ON public.saved_items FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Remove own saved items" ON public.saved_items FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

-- Free preview counts now read through destinations and include activities
CREATE OR REPLACE FUNCTION public.club_pick_counts()
RETURNS TABLE (kind text, country text, city text, category text, picks bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT x.kind, c.name, d.name, x.category, count(*)
  FROM (
    SELECT p.kind, p.destination_id, p.category FROM public.club_picks p WHERE p.published
    UNION ALL
    SELECT 'activity', a.destination_id, a.category FROM public.activities a WHERE a.published
  ) x
  JOIN public.destinations d ON d.id = x.destination_id AND d.published
  JOIN public.club_countries c ON c.id = d.country_id AND c.published
  GROUP BY 1, 2, 3, 4
$$;

-- Photos of published free content can be loaded by visitors
DROP POLICY "Published place covers read" ON storage.objects;
CREATE POLICY "Published place covers read" ON storage.objects FOR SELECT TO anon USING (
  bucket_id = 'travel-media' AND (
    EXISTS (SELECT 1 FROM public.club_countries c WHERE c.published AND c.cover_image = objects.name)
    OR EXISTS (SELECT 1 FROM public.destinations d WHERE d.published AND d.cover_image = objects.name)
    OR EXISTS (SELECT 1 FROM public.club_picks p WHERE p.published AND p.is_free AND p.cover_image = objects.name)
    OR EXISTS (SELECT 1 FROM public.activities a WHERE a.published AND NOT a.premium_only AND a.cover_image = objects.name)
    OR EXISTS (SELECT 1 FROM public.travel_deals t WHERE t.published AND NOT t.premium_only AND t.cover_image = objects.name)
    OR EXISTS (SELECT 1 FROM public.itineraries i WHERE i.published AND NOT i.premium_only AND i.cover_image = objects.name)
  )
);