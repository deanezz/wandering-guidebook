ALTER TABLE public.club_picks DROP CONSTRAINT club_picks_kind_check;
ALTER TABLE public.club_picks ADD CONSTRAINT club_picks_kind_check CHECK (kind IN ('stay','activity','nightlife','gem','trap'));
ALTER TABLE public.club_picks ADD COLUMN is_free boolean NOT NULL DEFAULT false;
GRANT SELECT ON public.club_picks TO anon;
CREATE POLICY "Public free picks" ON public.club_picks FOR SELECT TO anon USING (published AND is_free);
DROP POLICY "Owner reads picks" ON public.club_picks;
CREATE POLICY "Free picks or owner" ON public.club_picks FOR SELECT TO authenticated USING ((published AND is_free) OR (owner_id = (SELECT auth.uid()) AND (SELECT public.has_role((SELECT auth.uid()), 'admin'))));