ALTER TABLE public.travel_posts ADD COLUMN has_booking_details boolean NOT NULL DEFAULT false;

CREATE TABLE public.travel_post_booking_details (
  post_id uuid PRIMARY KEY REFERENCES public.travel_posts(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  details text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX travel_post_booking_details_owner ON public.travel_post_booking_details(owner_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.travel_post_booking_details TO authenticated;
GRANT ALL ON public.travel_post_booking_details TO service_role;
ALTER TABLE public.travel_post_booking_details ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads booking details" ON public.travel_post_booking_details FOR SELECT TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owner adds booking details" ON public.travel_post_booking_details FOR INSERT TO authenticated WITH CHECK (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')) AND EXISTS (SELECT 1 FROM public.travel_posts p WHERE p.id = post_id AND p.owner_id = (select auth.uid())));
CREATE POLICY "Owner edits booking details" ON public.travel_post_booking_details FOR UPDATE TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owner removes booking details" ON public.travel_post_booking_details FOR DELETE TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));