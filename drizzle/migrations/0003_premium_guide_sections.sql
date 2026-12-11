ALTER TABLE public.travel_posts
  ADD COLUMN country text NOT NULL DEFAULT '',
  ADD COLUMN premium_sections text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.travel_post_booking_details
  ADD COLUMN stays text NOT NULL DEFAULT '',
  ADD COLUMN transport text NOT NULL DEFAULT '',
  ADD COLUMN tickets text NOT NULL DEFAULT '',
  ADD COLUMN nightlife text NOT NULL DEFAULT '',
  ADD COLUMN food text NOT NULL DEFAULT '',
  ADD COLUMN itinerary text NOT NULL DEFAULT '',
  ADD COLUMN tips text NOT NULL DEFAULT '';

UPDATE public.travel_posts SET premium_sections = ARRAY['booking'] WHERE has_booking_details;