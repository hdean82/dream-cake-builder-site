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
