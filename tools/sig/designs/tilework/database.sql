-- Tilework: the database change. APPLIED Dec 22, 2026 with the owner's yes (migration tilework_template_and_good_to_know).
-- 1) clean_know tidies the new "Good to Know" settings. 2) clean_site accepts the tilework template and keeps those settings.
-- 3) one row opens the template to Business and the free trial. A website without the new settings is saved exactly as before.

create or replace function shop_private.clean_know(k jsonb)
returns jsonb language sql immutable set search_path to ''
as $fn$
  select case when jsonb_typeof(k) is distinct from 'object' or z.o = '{}'::jsonb then '{}'::jsonb else jsonb_build_object('know', z.o) end
  from (select jsonb_strip_nulls(jsonb_build_object(
    'pat', case when k->>'pat' in ('petals','dots','plain') then k->>'pat' end,
    'c2', case when coalesce(k->>'c2','') ~ '^#[0-9a-fA-F]{6}$' then k->>'c2' end,
    'sign', nullif(left(trim(regexp_replace(coalesce(k->>'sign',''), '[<>]', '', 'g')), 40), ''),
    'off', (select jsonb_agg(distinct x) from jsonb_array_elements_text(case when jsonb_typeof(k->'off') = 'array' then k->'off' else '[]'::jsonb end) x
             where x in ('welcome','glance','favorites','about','reviews','gallery','menu','flavors','sizes','prices','steps','lead','policies','delivery','allergens','care','faq','contact')),
    't', (select jsonb_object_agg(e.key, left(trim(regexp_replace(e.value, '[<>"]', '', 'g')), 60)) from jsonb_each_text(case when jsonb_typeof(k->'t') = 'object' then k->'t' else '{}'::jsonb end) e
             where e.key in ('favorites','about','reviews','gallery','menu','flavors','sizes','prices','steps','lead','dates','policies','delivery','allergens','care','faq','contact','order') and trim(regexp_replace(e.value, '[<>"]', '', 'g')) <> ''),
    'lead', nullif(jsonb_strip_nulls(jsonb_build_object(
        'note', nullif(left(trim(regexp_replace(coalesce(k->'lead'->>'note',''), '[<>]', '', 'g')), 200), ''),
        'items', (select jsonb_agg(jsonb_build_object('n', left(trim(regexp_replace(x->>'n', '[<>]', '', 'g')), 60), 'w', least((x->>'w')::numeric, 104)) order by i)
                    from (select x, i from jsonb_array_elements(case when jsonb_typeof(k->'lead'->'items') = 'array' then k->'lead'->'items' else '[]'::jsonb end) with ordinality q(x, i)
                           where jsonb_typeof(x) = 'object' and coalesce(trim(x->>'n'),'') <> '' and coalesce(x->>'w','') ~ '^[0-9]{1,3}(\.[0-9]{1,2})?$' limit 8) a))), '{}'::jsonb),
    'steps', case when jsonb_typeof(k->'steps') = 'array' then coalesce((select jsonb_agg(jsonb_build_object('n', left(trim(regexp_replace(x->>'n', '[<>]', '', 'g')), 60), 'd', left(trim(regexp_replace(coalesce(x->>'d',''), '[<>]', '', 'g')), 300)) order by i)
                    from (select x, i from jsonb_array_elements(k->'steps') with ordinality q(x, i) where jsonb_typeof(x) = 'object' and coalesce(trim(x->>'n'),'') <> '' limit 6) a), '[]'::jsonb) end,
    'del', nullif(jsonb_strip_nulls(jsonb_build_object(
        'pickup', nullif(left(trim(regexp_replace(coalesce(k->'del'->>'pickup',''), '[<>]', '', 'g')), 600), ''),
        'setup', nullif(left(trim(regexp_replace(coalesce(k->'del'->>'setup',''), '[<>]', '', 'g')), 600), ''),
        'zones', (select jsonb_agg(jsonb_build_object('n', left(trim(regexp_replace(x->>'n', '[<>]', '', 'g')), 60), 'f', left(trim(regexp_replace(coalesce(x->>'f',''), '[<>]', '', 'g')), 30)) order by i)
                    from (select x, i from jsonb_array_elements(case when jsonb_typeof(k->'del'->'zones') = 'array' then k->'del'->'zones' else '[]'::jsonb end) with ordinality q(x, i)
                           where jsonb_typeof(x) = 'object' and coalesce(trim(x->>'n'),'') <> '' limit 4) a))), '{}'::jsonb),
    'al', nullif(jsonb_strip_nulls(jsonb_build_object(
        'body', nullif(left(trim(regexp_replace(coalesce(k->'al'->>'body',''), '[<>]', '', 'g')), 800), ''),
        'has', (select jsonb_agg(left(trim(regexp_replace(x, '[<>]', '', 'g')), 40) order by i)
                    from (select x, i from jsonb_array_elements_text(case when jsonb_typeof(k->'al'->'has') = 'array' then k->'al'->'has' else '[]'::jsonb end) with ordinality q(x, i) where trim(x) <> '' limit 16) a))), '{}'::jsonb),
    'care', (select jsonb_agg(jsonb_build_object('n', left(trim(regexp_replace(coalesce(x->>'n',''), '[<>]', '', 'g')), 30), 'b', left(trim(regexp_replace(x->>'b', '[<>]', '', 'g')), 300)) order by i)
                    from (select x, i from jsonb_array_elements(case when jsonb_typeof(k->'care') = 'array' then k->'care' else '[]'::jsonb end) with ordinality q(x, i)
                           where jsonb_typeof(x) = 'object' and coalesce(trim(x->>'b'),'') <> '' limit 8) a),
    'hours', (select jsonb_agg(jsonb_build_object('d', left(trim(regexp_replace(x->>'d', '[<>]', '', 'g')), 40), 'h', left(trim(regexp_replace(x->>'h', '[<>]', '', 'g')), 60)) order by i)
                    from (select x, i from jsonb_array_elements(case when jsonb_typeof(k->'hours') = 'array' then k->'hours' else '[]'::jsonb end) with ordinality q(x, i)
                           where jsonb_typeof(x) = 'object' and coalesce(trim(x->>'d'),'') <> '' and coalesce(trim(x->>'h'),'') <> '' limit 8) a)
  )) o) z
$fn$;
-- same permissions as clean_site on purpose: clean_site runs as whoever calls it, so a tighter helper would block saves

-- edits the live clean_site in place, so nothing another chat added to it is lost; stops if it doesn't look as expected
do $do$
declare d text := pg_get_functiondef('shop_private.clean_site(jsonb)'::regprocedure); a text := $q$'teacake') then s->>'style'$q$; n text;
begin
  if position('tilework' in d) > 0 then raise notice 'already done'; return; end if;
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'style list not found once'; end if;
  n := replace(d, a, $q$'teacake','tilework') then s->>'style'$q$);
  if n !~ '\)\s*\$function\$\s*$' then raise exception 'end not found'; end if;
  n := regexp_replace(n, '\)\s*\$function\$\s*$', $q$) || shop_private.clean_know(s->'know')$q$ || E'\n$function$\n');
  execute n;
end $do$;

insert into public.site_templates_premium (key, name, cents, enabled, sort, included)
values ('tilework', 'Tilework', 1900, false, 16, true)
on conflict (key) do update set included = true;
