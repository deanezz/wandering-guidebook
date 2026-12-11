CREATE INDEX destinations_cover_image_idx ON public.destinations (cover_image) WHERE cover_image <> '';
CREATE POLICY "Published place covers read" ON storage.objects FOR SELECT TO anon USING (
  bucket_id = 'travel-media' AND (
    EXISTS (SELECT 1 FROM public.club_countries c WHERE c.published AND c.cover_image = name)
    OR EXISTS (SELECT 1 FROM public.destinations d WHERE d.published AND d.cover_image = name)
  )
);