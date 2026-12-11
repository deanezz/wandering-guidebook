REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.subscriptions, public.lifetime_memberships, public.user_roles FROM anon, authenticated;
REVOKE ALL ON public.subscriptions, public.lifetime_memberships, public.user_roles FROM anon;
REVOKE ALL ON public.travel_post_booking_details FROM anon;