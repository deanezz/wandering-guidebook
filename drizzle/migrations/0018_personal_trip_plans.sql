CREATE TABLE public.personal_trip_plans (
  user_id uuid PRIMARY KEY DEFAULT auth.uid(),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT personal_trip_plans_data_object CHECK (jsonb_typeof(data) = 'object'),
  CONSTRAINT personal_trip_plans_data_size CHECK (octet_length(data::text) <= 1000000)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.personal_trip_plans TO authenticated;
GRANT ALL ON public.personal_trip_plans TO service_role;

ALTER TABLE public.personal_trip_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners read their own plan" ON public.personal_trip_plans
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owners create their own plan" ON public.personal_trip_plans
  FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners update their own plan" ON public.personal_trip_plans
  FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners delete their own plan" ON public.personal_trip_plans
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.personal_trip_plan_touch()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
begin
  if TG_OP = 'INSERT' then
    NEW.version := 1;
    NEW.created_at := now();
    NEW.updated_at := now();
    return NEW;
  end if;
  if NEW.version is distinct from OLD.version then
    raise exception 'PLAN_CONFLICT' using errcode = '40001';
  end if;
  NEW.user_id := OLD.user_id;
  NEW.created_at := OLD.created_at;
  NEW.version := OLD.version + 1;
  NEW.updated_at := now();
  return NEW;
end $$;

REVOKE EXECUTE ON FUNCTION public.personal_trip_plan_touch() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER personal_trip_plans_touch
  BEFORE INSERT OR UPDATE ON public.personal_trip_plans
  FOR EACH ROW EXECUTE FUNCTION public.personal_trip_plan_touch();