create table public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  destination text not null default '' check (char_length(destination) <= 160),
  start_date date,
  end_date date,
  notes text not null default '' check (char_length(notes) <= 4000),
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  version integer not null default 1,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);
create index trips_owner_idx on public.trips (owner_id);

create table public.trip_members (
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('owner','editor','viewer')),
  display_name text not null default '' check (char_length(display_name) <= 80),
  joined_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);
create index trip_members_user_idx on public.trip_members (user_id, trip_id);
create unique index trip_members_one_owner on public.trip_members (trip_id) where role = 'owner';

create table public.trip_invites (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  token_hash text not null unique,
  role text not null check (role in ('editor','viewer')),
  created_by uuid not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid
);
create index trip_invites_trip_idx on public.trip_invites (trip_id);

create table public.trip_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  kind text not null check (kind in ('stop','activity','note','recommendation','task')),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  day date,
  start_time time,
  location text not null default '' check (char_length(location) <= 200),
  notes text not null default '' check (char_length(notes) <= 2000),
  link text not null default '' check (link = '' or (link ~* '^https://' and char_length(link) <= 500)),
  done boolean not null default false,
  position integer not null default 0,
  created_by uuid not null,
  updated_by uuid,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index trip_items_trip_idx on public.trip_items (trip_id, day, position);

create table public.trip_expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  description text not null check (char_length(btrim(description)) between 1 and 160),
  amount_minor bigint not null check (amount_minor > 0 and amount_minor <= 100000000000),
  paid_by uuid not null,
  split_between uuid[] not null check (cardinality(split_between) between 1 and 50),
  spent_on date,
  created_by uuid not null,
  updated_by uuid,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index trip_expenses_trip_idx on public.trip_expenses (trip_id, created_at desc);

create table public.trip_bookings (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  type text not null check (type in ('Flight','Accommodation','Train','Ferry','Car rental','Activity','Restaurant','Transfer','Other')),
  provider text not null default '' check (char_length(provider) <= 100),
  reference text not null default '' check (char_length(reference) <= 100),
  status text not null default 'Booked' check (status in ('To book','Booked','Cancelled')),
  booking_date date,
  link text not null default '' check (link = '' or (link ~* '^https://' and char_length(link) <= 500)),
  notes text not null default '' check (char_length(notes) <= 1000),
  created_by uuid not null,
  updated_by uuid,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (btrim(provider) <> '' or btrim(reference) <> '')
);
create index trip_bookings_trip_idx on public.trip_bookings (trip_id, booking_date);

create table public.trip_documents (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  path text not null unique,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  mime_type text not null check (mime_type in ('application/pdf','image/jpeg','image/png','image/webp')),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  uploaded_by uuid not null,
  created_at timestamptz not null default now(),
  check (path like trip_id::text || '/%')
);
create index trip_documents_trip_idx on public.trip_documents (trip_id, created_at desc);

grant select, insert, update, delete on public.trips, public.trip_items, public.trip_expenses, public.trip_bookings to authenticated;
grant select, delete on public.trip_members to authenticated;
grant update (role) on public.trip_members to authenticated;
grant select (id, trip_id, role, created_at, expires_at, used_at), delete on public.trip_invites to authenticated;
grant select, insert, delete on public.trip_documents to authenticated;
grant all on public.trips, public.trip_members, public.trip_invites, public.trip_items, public.trip_expenses, public.trip_bookings, public.trip_documents to service_role;

alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.trip_invites enable row level security;
alter table public.trip_items enable row level security;
alter table public.trip_expenses enable row level security;
alter table public.trip_bookings enable row level security;
alter table public.trip_documents enable row level security;

-- Which trips the caller is on, by role. Security definer so policies on trip_members do not recurse.
create function public.user_trip_ids() returns setof uuid language sql stable security definer set search_path = public as
$$ select trip_id from public.trip_members where user_id = (select auth.uid()) $$;
create function public.user_editable_trip_ids() returns setof uuid language sql stable security definer set search_path = public as
$$ select trip_id from public.trip_members where user_id = (select auth.uid()) and role in ('owner','editor') $$;
create function public.user_owned_trip_ids() returns setof uuid language sql stable security definer set search_path = public as
$$ select trip_id from public.trip_members where user_id = (select auth.uid()) and role = 'owner' $$;
revoke execute on function public.user_trip_ids(), public.user_editable_trip_ids(), public.user_owned_trip_ids() from public, anon;
grant execute on function public.user_trip_ids(), public.user_editable_trip_ids(), public.user_owned_trip_ids() to authenticated, service_role;

-- The name shown to fellow travellers: the profile name, else the sign-in account's name. Never the email.
create function public.trip_member_name(_uid uuid) returns text language sql stable security definer set search_path = public as
$$ select left(coalesce(
     nullif(btrim((select display_name from public.profiles where id = _uid)), ''),
     nullif(btrim((select coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name') from auth.users where id = _uid)), ''),
     'Traveller'), 80) $$;
revoke execute on function public.trip_member_name(uuid) from public, anon, authenticated;

create function public.trip_add_owner() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.trip_members (trip_id, user_id, role, display_name)
  values (NEW.id, NEW.owner_id, 'owner', public.trip_member_name(NEW.owner_id));
  return NEW;
end $$;
revoke execute on function public.trip_add_owner() from public, anon, authenticated;
create trigger trips_add_owner after insert on public.trips for each row execute function public.trip_add_owner();

-- Every edit must start from the current copy: a stale version is refused, then version, time and editor are stamped.
create function public.trip_row_touch() returns trigger language plpgsql set search_path = public as $$
begin
  if NEW.version is distinct from OLD.version then
    raise exception 'TRIP_CONFLICT' using errcode = '40001';
  end if;
  NEW.version := OLD.version + 1;
  NEW.updated_at := now();
  NEW.created_at := OLD.created_at;
  NEW.updated_by := coalesce((select auth.uid()), OLD.updated_by);
  if TG_TABLE_NAME = 'trips' then
    NEW.owner_id := OLD.owner_id;
  else
    NEW.trip_id := OLD.trip_id;
    NEW.created_by := OLD.created_by;
  end if;
  return NEW;
end $$;
create trigger trips_touch before update on public.trips for each row execute function public.trip_row_touch();
create trigger trip_items_touch before update on public.trip_items for each row execute function public.trip_row_touch();
create trigger trip_expenses_touch before update on public.trip_expenses for each row execute function public.trip_row_touch();
create trigger trip_bookings_touch before update on public.trip_bookings for each row execute function public.trip_row_touch();

create function public.trip_expense_check() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.trip_members m where m.trip_id = NEW.trip_id and m.user_id = NEW.paid_by) then
    raise exception 'The payer must be on the trip' using errcode = '23514';
  end if;
  if exists (select 1 from unnest(NEW.split_between) u where u not in (select m.user_id from public.trip_members m where m.trip_id = NEW.trip_id)) then
    raise exception 'Everyone sharing the cost must be on the trip' using errcode = '23514';
  end if;
  return NEW;
end $$;
revoke execute on function public.trip_expense_check() from public, anon, authenticated;
create trigger trip_expenses_people before insert or update of paid_by, split_between on public.trip_expenses for each row execute function public.trip_expense_check();

-- Invitations: the link is returned once and only its hash is kept.
create function public.create_trip_invite(_trip uuid, _role text) returns text language plpgsql security definer set search_path = public as $$
declare _token text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
        _uid uuid := (select auth.uid());
begin
  if _uid is null or not exists (select 1 from public.trip_members where trip_id = _trip and user_id = _uid and role = 'owner') then
    raise exception 'Only the trip owner can invite people' using errcode = '42501';
  end if;
  if _role not in ('editor','viewer') then
    raise exception 'Unknown role' using errcode = '22023';
  end if;
  if (select count(*) from public.trip_invites where trip_id = _trip and used_at is null and expires_at > now()) >= 20 then
    raise exception 'INVITE_LIMIT' using errcode = 'P0001';
  end if;
  insert into public.trip_invites (trip_id, token_hash, role, created_by, expires_at)
  values (_trip, encode(sha256(convert_to(_token, 'UTF8')), 'hex'), _role, _uid, now() + interval '7 days');
  return _token;
end $$;

create function public.accept_trip_invite(_token text) returns uuid language plpgsql security definer set search_path = public as $$
declare _inv public.trip_invites; _uid uuid := (select auth.uid());
begin
  if _uid is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  select * into _inv from public.trip_invites where token_hash = encode(sha256(convert_to(coalesce(_token, ''), 'UTF8')), 'hex') for update;
  if not found then
    raise exception 'INVITE_INVALID' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.trip_members where trip_id = _inv.trip_id and user_id = _uid) then
    return _inv.trip_id;
  end if;
  if _inv.used_at is not null or _inv.expires_at <= now() then
    raise exception 'INVITE_INVALID' using errcode = 'P0001';
  end if;
  if (select count(*) from public.trip_members where trip_id = _inv.trip_id) >= 30 then
    raise exception 'TRIP_FULL' using errcode = 'P0001';
  end if;
  update public.trip_invites set used_at = now(), used_by = _uid where id = _inv.id;
  insert into public.trip_members (trip_id, user_id, role, display_name)
  values (_inv.trip_id, _uid, _inv.role, public.trip_member_name(_uid));
  return _inv.trip_id;
end $$;
revoke execute on function public.create_trip_invite(uuid, text), public.accept_trip_invite(text) from public, anon;
grant execute on function public.create_trip_invite(uuid, text), public.accept_trip_invite(text) to authenticated, service_role;

-- Policies
create policy "Members read their trips" on public.trips for select to authenticated
  using (owner_id = (select auth.uid()) or id in (select public.user_trip_ids()));
create policy "People create their own trips" on public.trips for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "Owners and editors change trips" on public.trips for update to authenticated
  using (id in (select public.user_editable_trip_ids())) with check (id in (select public.user_editable_trip_ids()));
create policy "Owners delete trips" on public.trips for delete to authenticated
  using (id in (select public.user_owned_trip_ids()));

create policy "Members see who is on their trips" on public.trip_members for select to authenticated
  using (trip_id in (select public.user_trip_ids()));
create policy "Owners change roles" on public.trip_members for update to authenticated
  using (role <> 'owner' and trip_id in (select public.user_owned_trip_ids())) with check (role in ('editor','viewer'));
create policy "Owners remove people and people leave" on public.trip_members for delete to authenticated
  using (role <> 'owner' and (user_id = (select auth.uid()) or trip_id in (select public.user_owned_trip_ids())));

create policy "Owners see invitations" on public.trip_invites for select to authenticated
  using (trip_id in (select public.user_owned_trip_ids()));
create policy "Owners cancel invitations" on public.trip_invites for delete to authenticated
  using (trip_id in (select public.user_owned_trip_ids()));

create policy "Members read items" on public.trip_items for select to authenticated using (trip_id in (select public.user_trip_ids()));
create policy "Editors add items" on public.trip_items for insert to authenticated with check (created_by = (select auth.uid()) and trip_id in (select public.user_editable_trip_ids()));
create policy "Editors change items" on public.trip_items for update to authenticated using (trip_id in (select public.user_editable_trip_ids())) with check (trip_id in (select public.user_editable_trip_ids()));
create policy "Editors remove items" on public.trip_items for delete to authenticated using (trip_id in (select public.user_editable_trip_ids()));

create policy "Members read expenses" on public.trip_expenses for select to authenticated using (trip_id in (select public.user_trip_ids()));
create policy "Editors add expenses" on public.trip_expenses for insert to authenticated with check (created_by = (select auth.uid()) and trip_id in (select public.user_editable_trip_ids()));
create policy "Editors change expenses" on public.trip_expenses for update to authenticated using (trip_id in (select public.user_editable_trip_ids())) with check (trip_id in (select public.user_editable_trip_ids()));
create policy "Editors remove expenses" on public.trip_expenses for delete to authenticated using (trip_id in (select public.user_editable_trip_ids()));

create policy "Members read bookings" on public.trip_bookings for select to authenticated using (trip_id in (select public.user_trip_ids()));
create policy "Editors add bookings" on public.trip_bookings for insert to authenticated with check (created_by = (select auth.uid()) and trip_id in (select public.user_editable_trip_ids()));
create policy "Editors change bookings" on public.trip_bookings for update to authenticated using (trip_id in (select public.user_editable_trip_ids())) with check (trip_id in (select public.user_editable_trip_ids()));
create policy "Editors remove bookings" on public.trip_bookings for delete to authenticated using (trip_id in (select public.user_editable_trip_ids()));

create policy "Members read documents" on public.trip_documents for select to authenticated using (trip_id in (select public.user_trip_ids()));
create policy "Editors add documents" on public.trip_documents for insert to authenticated with check (uploaded_by = (select auth.uid()) and trip_id in (select public.user_editable_trip_ids()));
create policy "Uploaders and owners remove documents" on public.trip_documents for delete to authenticated
  using (trip_id in (select public.user_owned_trip_ids()) or (uploaded_by = (select auth.uid()) and trip_id in (select public.user_editable_trip_ids())));

-- Private files: the first folder of the path is the trip id.
create policy "Trip members read trip documents" on storage.objects for select to authenticated
  using (bucket_id = 'trip-documents' and (storage.foldername(objects.name))[1] in (select t::text from public.user_trip_ids() t));
create policy "Trip editors upload trip documents" on storage.objects for insert to authenticated
  with check (bucket_id = 'trip-documents' and (storage.foldername(objects.name))[1] in (select t::text from public.user_editable_trip_ids() t));
create policy "Uploaders and owners remove trip documents" on storage.objects for delete to authenticated
  using (bucket_id = 'trip-documents' and (
    (storage.foldername(objects.name))[1] in (select t::text from public.user_owned_trip_ids() t)
    or (objects.owner_id = (select auth.uid())::text and (storage.foldername(objects.name))[1] in (select t::text from public.user_editable_trip_ids() t))));

-- Live updates: a data-free ring on a private per-trip topic whenever anything on the trip changes.
create function public.trip_ring() returns trigger language plpgsql security definer set search_path = '' as $$
declare _id uuid;
begin
  if TG_OP = 'DELETE' then _id := OLD.id; else _id := NEW.id; end if;
  begin
    perform realtime.send(jsonb_build_object('at', extract(epoch from clock_timestamp())), 'changed', 'trip:' || _id::text, true);
  exception when others then null;
  end;
  return null;
end $$;
create function public.trip_ring_rows() returns trigger language plpgsql security definer set search_path = '' as $$
declare _id uuid;
begin
  if TG_OP = 'INSERT' then
    for _id in select distinct trip_id from new_rows loop
      begin perform realtime.send(jsonb_build_object('at', extract(epoch from clock_timestamp())), 'changed', 'trip:' || _id::text, true); exception when others then null; end;
    end loop;
  elsif TG_OP = 'DELETE' then
    for _id in select distinct trip_id from old_rows loop
      begin perform realtime.send(jsonb_build_object('at', extract(epoch from clock_timestamp())), 'changed', 'trip:' || _id::text, true); exception when others then null; end;
    end loop;
  else
    for _id in select trip_id from new_rows union select trip_id from old_rows loop
      begin perform realtime.send(jsonb_build_object('at', extract(epoch from clock_timestamp())), 'changed', 'trip:' || _id::text, true); exception when others then null; end;
    end loop;
  end if;
  return null;
end $$;
revoke execute on function public.trip_ring(), public.trip_ring_rows() from public, anon, authenticated;
create trigger trips_ring after insert or update or delete on public.trips for each row execute function public.trip_ring();
do $$
declare _t text;
begin
  foreach _t in array array['trip_members','trip_items','trip_expenses','trip_bookings','trip_documents'] loop
    execute format('create trigger %I after insert on public.%I referencing new table as new_rows for each statement execute function public.trip_ring_rows()', _t || '_ring_ins', _t);
    execute format('create trigger %I after update on public.%I referencing old table as old_rows new table as new_rows for each statement execute function public.trip_ring_rows()', _t || '_ring_upd', _t);
    execute format('create trigger %I after delete on public.%I referencing old table as old_rows for each statement execute function public.trip_ring_rows()', _t || '_ring_del', _t);
  end loop;
end $$;

create policy "Trip members hear their trip changes" on realtime.messages for select to authenticated
  using ((select realtime.topic()) in (select 'trip:' || t::text from public.user_trip_ids() t));