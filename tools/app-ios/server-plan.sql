-- The app's server side (run January 1, 2027, owner's yes). Only new tables and functions; nothing that existed was changed.
-- Rules (owner): paying Pro only, never the free trial; off by itself when Pro ends; never an address, phone, email, price or dietary tag to a customer.
-- Customers and visitors reach all of this through the app-customer function or through the signed-in functions below, never the tables.

create table public.app_invites (
  user_id uuid primary key references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  made_at timestamptz not null default now()
);
create table public.app_listings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  on_ boolean not null default false,
  name text not null check (length(name) between 1 and 80),
  zip text not null check (zip ~ '^\d{5}$'),
  miles int not null default 25 check (miles in (10, 25, 50)),
  saved_at timestamptz not null default now()
);
create table public.app_cakes (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9_-]{2,40}$'),
  name text not null check (length(name) between 1 and 80),
  design jsonb not null,
  pic text not null default '',
  saved_at timestamptz not null default now(),
  primary key (user_id, id)
);
-- the 3D design behind a request, so the baker can open it later. Stays when the customer deletes their account; goes with the request.
create table public.app_sends (
  request_id uuid primary key references public.shop_requests(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  design jsonb not null,
  sent_at timestamptz not null default now()
);
create index app_sends_user on public.app_sends(user_id, sent_at);
create table public.app_zips (zip text primary key, city text not null, state text not null, lat real not null, lng real not null);
-- how often an address or visitor asked (scrambled, never the address itself), kept two days
create table public.app_hits (id bigint generated always as identity primary key, kind text not null, who text not null, at timestamptz not null default now());
create index app_hits_find on public.app_hits(kind, who, at);

alter table public.app_invites enable row level security;
alter table public.app_listings enable row level security;
alter table public.app_cakes enable row level security;
alter table public.app_sends enable row level security;
alter table public.app_zips enable row level security;
alter table public.app_hits enable row level security;
revoke all on public.app_invites, public.app_listings, public.app_cakes, public.app_sends, public.app_zips, public.app_hits from anon, authenticated;

insert into public.dcb_flags(key, on_) values ('app_customers_open', false) on conflict do nothing;

-- Paying Pro right now, or one of our never-ending accounts. The trial does not count.
create function public.app_is_paying_pro(u uuid) returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.billing_subscriptions s where s.user_id = u and s.livemode and s.status in ('active', 'past_due') and s.plan_key in ('business', 'bakery') and s.current_period_end > now())
      or exists (select 1 from public.studio_access_grants g where g.user_id = u and g.expires_at is null) $$;

-- what a customer may know about a baker: a name and a town
create function public.app_baker(u uuid) returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('id', b.id, 'name', coalesce(l.name, nullif(trim(b.name), ''), 'Your Baker'), 'town', coalesce(z.city || ', ' || z.state, ''))
  from public.shop_businesses b left join public.app_listings l on l.user_id = b.owner_id left join public.app_zips z on z.zip = l.zip
  where b.owner_id = u order by b.created_at limit 1 $$;

create function public.app_open_invite(p_code text) returns jsonb language sql stable security definer set search_path to '' as $$
  select public.app_baker(i.user_id) || jsonb_build_object('code', i.code) from public.app_invites i where (i.code = upper(trim(p_code)) or i.slug = lower(trim(p_code))) and public.app_is_paying_pro(i.user_id) $$;

-- nearest first; the baker's own distance decides, and a bakery with no photo is not shown
create function public.app_find_bakers(p_zip text) returns jsonb language sql stable security definer set search_path to '' as $$
  with me as (select lat, lng from public.app_zips where zip = p_zip),
  near as (
    select l.user_id, l.name, l.miles m, z.city || ', ' || z.state town,
      2 * 3958.8 * asin(least(1, sqrt(power(sin(radians(z.lat - me.lat) / 2), 2) + cos(radians(me.lat)) * cos(radians(z.lat)) * power(sin(radians(z.lng - me.lng) / 2), 2)))) d
    from public.app_listings l join public.app_zips z on z.zip = l.zip cross join me where l.on_)
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'town', x.town, 'miles', round(x.d::numeric, 1), 'path', x.path) order by x.d, x.name), '[]'::jsonb)
  from (select b.id, n.name, n.town, n.d, g.path from near n
    join lateral (select id from public.shop_businesses where owner_id = n.user_id order by created_at limit 1) b on true
    join lateral (select path from public.shop_gallery where business_id = b.id and not hidden and not blur order by featured desc, sort, id limit 1) g on true
    where n.d <= n.m and public.app_is_paying_pro(n.user_id) order by n.d limit 20) x $$;

create function public.app_baker_photos(p_id uuid) returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(g.path order by g.featured desc, g.sort, g.id), '[]'::jsonb) from (
    select g.* from public.shop_gallery g join public.shop_businesses b on b.id = g.business_id
    where b.id = p_id and not g.hidden and not g.blur and public.app_is_paying_pro(b.owner_id) and exists (select 1 from public.app_listings l where l.user_id = b.owner_id and l.on_)
    order by g.featured desc, g.sort, g.id limit 6) g $$;

-- counts one more try, and says whether it is still under the limit
create function public.app_hit(p_kind text, p_who text, p_max int, p_every interval) returns boolean language plpgsql security definer set search_path to '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_kind || p_who, 7));
  if random() < 0.02 then delete from public.app_hits where at < now() - interval '2 days'; end if;
  if (select count(*) from public.app_hits where kind = p_kind and who = p_who and at > now() - p_every) >= p_max then return false; end if;
  insert into public.app_hits(kind, who) values (p_kind, p_who); return true;
end $$;

-- a customer's cake becomes a request in that baker's Orders. Only the app-customer function calls this, after it checked who is asking.
create function public.app_take_request(p_user uuid, p_email text, p jsonb, p_path text) returns uuid language plpgsql security definer set search_path to '' as $$
declare b public.shop_businesses%rowtype; rid uuid; d date; n int; nm text := left(trim(p->>'name'), 80); sz text;
begin
  select * into b from public.shop_businesses where id = (p->>'baker')::uuid;
  if not found or not public.app_is_paying_pro(b.owner_id)
     or not (exists (select 1 from public.app_listings where user_id = b.owner_id and on_) or exists (select 1 from public.app_invites where user_id = b.owner_id and code = upper(coalesce(p->>'code', '')))) then
    raise exception 'This baker is not taking cakes from the app right now.' using errcode = 'P0001'; end if;
  d := (p->>'date')::date; n := (p->>'guests')::int;
  if d < (now() at time zone coalesce(b.timezone, 'America/Chicago'))::date + greatest(7, coalesce((b.public_info->'form'->>'minDays')::int, 0)) then
    raise exception 'This baker needs at least % days. Please pick a later date.', greatest(7, coalesce((b.public_info->'form'->>'minDays')::int, 0)) using errcode = 'P0001'; end if;
  if coalesce(b.public_info->'full_dates', '[]') ? to_char(d, 'YYYY-MM-DD') then raise exception 'That date is fully booked with this baker. Please pick another date.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtextextended(b.id::text || lower(p_email), 0));
  -- the same cake tapped twice is one request
  select s.request_id into rid from public.app_sends s join public.shop_requests r on r.id = s.request_id where s.user_id = p_user and r.business_id = b.id and r.event_date = d and r.servings = n and s.design = p->'design' and s.sent_at > now() - interval '30 minutes' limit 1;
  if rid is not null then return rid; end if;
  if (select count(*) from public.app_sends where user_id = p_user and sent_at > now() - interval '1 day') >= 5 then raise exception 'You have sent 5 cakes today. Please try again tomorrow.' using errcode = 'P0001'; end if;
  -- sizes are always written top tier first
  select string_agg(trim(to_char((t->>'d')::numeric, 'FM990.##'), '.') || '"', '+' order by i desc) into sz from jsonb_array_elements(p->'design'->'tiers') with ordinality x(t, i) where t->>'d' ~ '^\d+(\.\d+)?$';
  insert into public.shop_requests(first_name, last_name, business_id, name, email, event_date, servings, details, image_paths, answers)
  values (left(trim(p->>'first'), 60), left(trim(p->>'last'), 60), b.id, left(trim(p->>'first') || ' ' || trim(p->>'last'), 120), lower(trim(p_email)), d, n,
    'Designed in 3D in the Dream Cake Studio app. The picture shows the whole cake. It is an inspiration design, so the bakery confirms the exact price and availability.',
    array[p_path], jsonb_build_array(jsonb_build_object('q', 'Cake Name', 'a', nm)) || case when sz is null then '[]'::jsonb else jsonb_build_array(jsonb_build_object('q', 'Tier Sizes', 'a', sz)) end || jsonb_build_array(jsonb_build_object('q', 'Sent From', 'a', 'Dream Cake Studio App')))
  returning id into rid;
  insert into public.app_sends(request_id, user_id, name, design) values (rid, p_user, nm, p->'design');
  return rid;
end $$;

-- ---- signed in: customers
create function public.app_cakes() returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'design', design, 'pic', pic, 'at', floor(extract(epoch from saved_at) * 1000)) order by saved_at desc), '[]'::jsonb) from public.app_cakes where user_id = (select auth.uid()) $$;
create function public.app_cake_save(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'Please sign in again.'; end if;
  if jsonb_typeof(p->'design'->'tiers') is distinct from 'array' or length((p->'design')::text) > 400000 then raise exception 'This cake could not be saved.'; end if;
  if coalesce(p->>'pic', '') !~ '^(data:image/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+)?$' or length(coalesce(p->>'pic', '')) > 200000 then raise exception 'The picture could not be saved.'; end if;
  perform pg_advisory_xact_lock(hashtextextended('cakes' || u::text, 0));
  if not exists (select 1 from public.app_cakes where user_id = u and id = p->>'id') and (select count(*) from public.app_cakes where user_id = u) >= 3 then raise exception 'You already have 3 saved cakes.'; end if;
  insert into public.app_cakes(user_id, id, name, design, pic) values (u, p->>'id', coalesce(nullif(left(trim(p->>'name'), 80), ''), 'My Cake'), p->'design', coalesce(p->>'pic', ''))
  on conflict (user_id, id) do update set name = excluded.name, design = excluded.design, pic = excluded.pic, saved_at = now();
  return jsonb_build_object('id', p->>'id');
end $$;
create function public.app_cake_delete(p_id text) returns boolean language sql security definer set search_path to '' as $$
  with x as (delete from public.app_cakes where user_id = (select auth.uid()) and id = p_id returning 1) select exists (select 1 from x) $$;

-- ---- signed in: bakers
create function public.app_my_invite() returns jsonb language plpgsql security definer set search_path to '' as $$
declare u uuid := auth.uid(); i public.app_invites%rowtype; base text; s text; c text; k int := 0;
begin
  if u is null or not public.app_is_paying_pro(u) then raise exception 'Invite links come with a paid Pro plan.' using errcode = 'P0001'; end if;
  select * into i from public.app_invites where user_id = u;
  while i.user_id is null loop
    k := k + 1; if k > 40 then raise exception 'We could not make your link. Please try again.'; end if;
    base := coalesce((select l.name from public.app_listings l where l.user_id = u), (select b.name from public.shop_businesses b where b.owner_id = u order by created_at limit 1), 'bakery');
    base := trim(both '-' from left(regexp_replace(lower(base), '[^a-z0-9]+', '-', 'g'), 48)); if length(base) < 3 then base := 'bakery-' || base; end if; base := trim(both '-' from base);
    s := case when k = 1 then base else base || '-' || (10 + floor(random() * 9000))::int end;
    -- no letters or numbers that look alike
    select string_agg(substr('ABCDEFGHJKMNPQRTUVWXYZ2346789', 1 + (get_byte(extensions.gen_random_bytes(1), 0) % 29), 1), '') into c from generate_series(1, 6);
    insert into public.app_invites(user_id, slug, code) values (u, s, c) on conflict do nothing returning * into i;
    if i.user_id is null then select * into i from public.app_invites where user_id = u; end if;
  end loop;
  return jsonb_build_object('link', 'https://www.dreamcakebuilder.com/with/' || i.slug, 'code', i.code);
end $$;
create function public.app_listing_get() returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_strip_nulls(jsonb_build_object('on', coalesce(l.on_, false), 'name', l.name, 'zip', l.zip, 'miles', coalesce(l.miles, 25), 'shop', b.id is not null,
    'path', (select path from public.shop_gallery where business_id = b.id and not hidden and not blur order by featured desc, sort, id limit 1)))
  from (select (select auth.uid()) u) me left join public.app_listings l on l.user_id = me.u left join lateral (select id from public.shop_businesses where owner_id = me.u order by created_at limit 1) b on true $$;
create function public.app_listing_save(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $$
declare u uuid := auth.uid();
begin
  if u is null or not public.app_is_paying_pro(u) then raise exception 'Find a Baker comes with a paid Pro plan.' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.shop_businesses where owner_id = u) then raise exception 'Open Baker Workspace once to set up your bakery, then come back.' using errcode = 'P0001'; end if;
  if coalesce(length(trim(p->>'name')), 0) = 0 then raise exception 'Add your bakery name.' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.app_zips where zip = p->>'zip') then raise exception 'We do not know that ZIP code. Please check it.' using errcode = 'P0001'; end if;
  insert into public.app_listings(user_id, on_, name, zip, miles) values (u, coalesce((p->>'on')::boolean, false), left(trim(p->>'name'), 80), p->>'zip', case when p->>'miles' in ('10', '25', '50') then (p->>'miles')::int else 25 end)
  on conflict (user_id) do update set on_ = excluded.on_, name = excluded.name, zip = excluded.zip, miles = excluded.miles, saved_at = now();
  return public.app_listing_get();
end $$;

-- who may call what: the first group only our own server, the second only people who are signed in
revoke all on function public.app_is_paying_pro(uuid), public.app_baker(uuid), public.app_open_invite(text), public.app_find_bakers(text), public.app_baker_photos(uuid), public.app_hit(text, text, int, interval), public.app_take_request(uuid, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.app_is_paying_pro(uuid), public.app_baker(uuid), public.app_open_invite(text), public.app_find_bakers(text), public.app_baker_photos(uuid), public.app_hit(text, text, int, interval), public.app_take_request(uuid, text, jsonb, text) to service_role;
revoke all on function public.app_cakes(), public.app_cake_save(jsonb), public.app_cake_delete(text), public.app_my_invite(), public.app_listing_get(), public.app_listing_save(jsonb) from public, anon;
grant execute on function public.app_cakes(), public.app_cake_save(jsonb), public.app_cake_delete(text), public.app_my_invite(), public.app_listing_get(), public.app_listing_save(jsonb) to authenticated;

-- The 3D cake behind a request sent from the app, for Orders (shop.html rqApp3d). Only the baker who owns the request.
create function public.app_request_design(p_request uuid) returns jsonb language sql stable security definer set search_path to '' as $$
  select s.design || jsonb_build_object('name', s.name) from public.app_sends s join public.shop_requests r on r.id = s.request_id join public.shop_businesses b on b.id = r.business_id
  where s.request_id = p_request and b.owner_id = (select auth.uid()) $$;
revoke all on function public.app_request_design(uuid) from public, anon;
grant execute on function public.app_request_design(uuid) to authenticated;
