DROP POLICY "Published place covers read" ON storage.objects;
CREATE POLICY "Published place covers read" ON storage.objects FOR SELECT TO anon USING (
  bucket_id = 'travel-media' AND (
    EXISTS (SELECT 1 FROM public.club_countries c WHERE c.published AND c.cover_image = objects.name)
    OR EXISTS (SELECT 1 FROM public.destinations d WHERE d.published AND d.cover_image = objects.name)
  )
);