-- Pass 6A: the baker's pickup address never leaves the server before it should.
-- Private unless the baker turned "Only show it once the invoice is paid" off (a missing setting counts as on).
create or replace function shop_private.pickup_private(b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select lower(s.data->'settings'->>'pickupPaidOnly') from public.shop_snapshots s where s.business_id = b), 'true') <> 'false'
$$;
revoke all on function shop_private.pickup_private(uuid) from public, anon, authenticated;

-- Order form: blank the address (the shop's own or one typed for that form) and say it is shared later.
create or replace function shop_private.form_pickup_safe(p_slug text, r jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare b uuid;
begin
  if jsonb_typeof(r->'form') is distinct from 'object' then return r; end if;
  select id into b from public.shop_businesses where slug = p_slug;
  if coalesce(r->'form'->>'pickupLater','false') = 'true' or b is null or shop_private.pickup_private(b) then
    return jsonb_set(r, '{form}', (r->'form') || '{"pickup":"","pickupLater":true}'::jsonb);
  end if;
  return r;
end $$;
revoke all on function shop_private.form_pickup_safe(text, jsonb) from public;
grant execute on function shop_private.form_pickup_safe(text, jsonb) to anon, authenticated, service_role;

create or replace function public.shop_form_info(p_slug text) returns jsonb language sql stable set search_path = '' as $$
  select shop_private.form_pickup_safe(p_slug, shop_private.form_info(p_slug)) $$;
create or replace function public.shop_form_info2(p_slug text, p_form text default '') returns jsonb language sql stable set search_path = '' as $$
  select shop_private.form_pickup_safe(p_slug, shop_private.form_info2(p_slug, p_form)) $$;

-- Quote and invoice links: until the order is paid in full, the address is taken out of the page, its top line and the contract.
create or replace function shop_private.hide_pickup(b uuid, d jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare say constant text := 'Address shared once your invoice is paid in full'; later constant text := 'The address is shared once your invoice is paid in full';
  own text; a text; v text; tot numeric; bal numeric; c text; h text;
begin
  if jsonb_typeof(d) is distinct from 'object' or not shop_private.pickup_private(b) then return d; end if;
  tot := coalesce(nullif(regexp_replace(coalesce(d->>'total',''), '[^0-9.]', '', 'g'), '')::numeric, 0);
  bal := case when coalesce(d->>'bal','') ~ '^\s*[-−]' then 0 else coalesce(nullif(regexp_replace(coalesce(d->>'bal',''), '[^0-9.]', '', 'g'), '')::numeric, 0) end;
  if tot > 0 and bal <= 0.005 and jsonb_typeof(d->'cancelled') is distinct from 'object' then return d; end if;
  select trim(s.data->'settings'->>'address') into own from public.shop_snapshots s where s.business_id = b;
  c := coalesce(d->>'contact',''); h := coalesce(d#>>'{contract,h}','');
  foreach a in array array[own, case when d->>'handoff' = 'Pickup' and coalesce(d->>'address','') !~* '^address shared' then trim(d->>'address') end] loop
    continue when a is null or length(a) < 6;
    c := replace(replace(c, a || ' · ', ''), a, '');
    foreach v in array array[a, replace(replace(replace(replace(replace(replace(a,'&','&amp;'),'<','&lt;'),'>','&gt;'),'"','&quot;'),'''','&#39;'), E'\n','<br>'), replace(replace(a,'&','&amp;'), E'\n','<br>')] loop
      h := replace(h, v, later);
    end loop;
  end loop;
  if d ? 'contact' then d := jsonb_set(d, '{contact}', to_jsonb(c)); end if;
  if coalesce(d#>>'{contract,h}','') <> '' then d := jsonb_set(d, '{contract,h}', to_jsonb(h)); end if;
  if d->>'handoff' = 'Pickup' and coalesce(d->>'address','') <> '' then d := jsonb_set(d, '{address}', to_jsonb(say)); end if;
  return d;
exception when invalid_text_representation then return d - 'address' - 'contact';
end $$;
revoke all on function shop_private.hide_pickup(uuid, jsonb) from public, anon, authenticated;

do $$ declare f text; begin
  select pg_get_functiondef('shop_private.quote_view(uuid)'::regprocedure) into f;
  if position('jsonb_build_object(''doc'', l.doc,' in f) = 0 then raise exception 'quote_view changed'; end if;
  execute replace(f, 'jsonb_build_object(''doc'', l.doc,', 'jsonb_build_object(''doc'', shop_private.hide_pickup(l.business_id, l.doc),');
end $$;
