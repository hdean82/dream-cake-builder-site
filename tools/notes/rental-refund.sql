-- Card refunds of rental stand deposits (Dec 28). One row per rental; the unique index is the double-refund lock.
create table public.shop_rental_refunds (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.shop_businesses(id) on delete cascade,
  order_ref text not null,
  rental_id text not null,
  payment_id uuid not null references public.shop_online_payments(id) on delete cascade,
  amount_cents integer not null check (amount_cents > 0),
  provider text not null,
  status text not null default 'pending' check (status in ('pending','done','failed')),
  provider_ref text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  done_at timestamptz
);
create unique index shop_rental_refunds_once on public.shop_rental_refunds (business_id, order_ref, rental_id) where status <> 'failed';
create index shop_rental_refunds_payment on public.shop_rental_refunds (payment_id);
alter table public.shop_rental_refunds enable row level security;
revoke all on public.shop_rental_refunds from anon, authenticated;

create function public.shop_rental_refund_claim(p_biz uuid, p_order text, p_rental text, p_payment uuid, p_cents integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare pay record; r record; used bigint;
begin
  -- Locking the charge makes two clicks, tabs or devices take turns.
  select * into pay from public.shop_online_payments where id = p_payment and business_id = p_biz and order_ref = p_order and what = 'rental' for update;
  if not found then return jsonb_build_object('state','nopay'); end if;
  select * into r from public.shop_rental_refunds where business_id = p_biz and order_ref = p_order and rental_id = p_rental and status <> 'failed';
  if found then
    if r.status = 'done' then return jsonb_build_object('state','done','row',to_jsonb(r)); end if;
    if r.updated_at > now() - interval '60 seconds' then return jsonb_build_object('state','busy'); end if;
    -- Past about a day the card company forgets the retry key, so never send it again by itself.
    if r.created_at < now() - interval '23 hours' then return jsonb_build_object('state','stale'); end if;
    update public.shop_rental_refunds set updated_at = now() where id = r.id;
    return jsonb_build_object('state','send','row',to_jsonb(r));
  end if;
  select coalesce((select sum(amount_cents) from public.shop_refunds where payment_id = p_payment),0)
       + coalesce((select sum(amount_cents) from public.shop_rental_refunds where payment_id = p_payment and status = 'pending'),0) into used;
  if p_cents <= 0 or used + p_cents > pay.amount_cents then return jsonb_build_object('state','over'); end if;
  insert into public.shop_rental_refunds (business_id, order_ref, rental_id, payment_id, amount_cents, provider)
  values (p_biz, p_order, p_rental, p_payment, p_cents, coalesce(pay.provider,'stripe')) returning * into r;
  return jsonb_build_object('state','send','row',to_jsonb(r));
end $$;

create function public.shop_rental_refund_done(p_id uuid, p_ref text)
returns void language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  update public.shop_rental_refunds set status = 'done', provider_ref = p_ref, done_at = now(), updated_at = now() where id = p_id and status = 'pending' returning * into r;
  if found then
    insert into public.shop_refunds (business_id, payment_id, amount_cents, provider, provider_ref, reason)
    values (r.business_id, r.payment_id, r.amount_cents, r.provider, p_ref, 'Stand deposit returned');
  end if;
end $$;

revoke all on function public.shop_rental_refund_claim(uuid,text,text,uuid,integer) from public, anon, authenticated;
revoke all on function public.shop_rental_refund_done(uuid,text) from public, anon, authenticated;
grant execute on function public.shop_rental_refund_claim(uuid,text,text,uuid,integer) to service_role;
grant execute on function public.shop_rental_refund_done(uuid,text) to service_role;
