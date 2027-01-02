-- DRAFT, NOT RUN (January 1, 2027). What the app needs on the server for Invite a Customer and Find a Baker Listing.
-- Run only after the owner says yes, and after testing with the Test Client. It adds new tables and functions; it changes nothing that exists.
-- Rules (owner): paying Pro only, never the free trial; off by itself when Pro ends; never address, phone, prices or dietary tags.

create table if not exists public.app_invites (
  user_id uuid primary key references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  made_at timestamptz not null default now()
);
create table if not exists public.app_listings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  on_ boolean not null default false,
  name text not null check (length(name) between 1 and 80),
  zip text not null check (zip ~ '^\d{5}$'),
  miles int not null default 25 check (miles in (10, 25, 50)),
  saved_at timestamptz not null default now()
);
alter table public.app_invites enable row level security;
alter table public.app_listings enable row level security;
revoke all on public.app_invites, public.app_listings from anon, authenticated; -- only through the functions below

-- Paying Pro right now (or one of our never-ending accounts). The trial does not count.
create or replace function public.app_is_paying_pro(u uuid) returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.billing_subscriptions s where s.user_id = u and s.livemode and s.status in ('active', 'past_due') and s.plan_key in ('business', 'bakery'))
      or exists (select 1 from public.studio_access_grants g where g.user_id = u and g.expires_at is null) $$;
revoke all on function public.app_is_paying_pro(uuid) from public, anon, authenticated;

-- Still to write with the customer side: app_my_invite, app_listing_get, app_listing_save, app_find_bakers (by ZIP distance),
-- app_open_invite (slug or code; answers "not working" when that baker is no longer paying Pro), and the customer's request to a baker.
-- Also needed: the app's own address on the allowed list of beta, sign-in-code, account-delete, contact-message, cake-from-photo and cake-idea.

-- ---- What the finished customer side asks for (src/api.js). All DRAFT, none of it exists yet.
-- app_open_invite(p_code)   anyone        {id, name, town} or null when the code is wrong, turned off, or that baker is not paying Pro
-- app_find_bakers(p_zip)    anyone        [{id, name, town, miles, photo}] paying Pro, listing on, at least one gallery photo, within THEIR miles; nearest first, 20 at most
-- app_baker_cakes(p_id)     anyone        up to 6 gallery photo links, only for a listed or inviting baker
-- app_cakes()               signed in     [{id, name, at, design, pic}] their own, 3 at most
-- app_cake_save(p)          signed in     {id, name, design, pic}; the server refuses a 4th and anything too big
-- app_cake_delete(p_id)     signed in
-- edge function app-customer: {action:'code', email} makes the free account if needed (never a trial, never a baker) and emails the code, same limits as sign-in-code;
--   {action:'send', baker, code, date, guests, zip, first, last, cake, name, design, pic} signed in, email confirmed, date 7 days away or more, a few a day; becomes a request in that baker's Orders.
-- Never returned to a customer: address, phone, email, prices, dietary tags.
