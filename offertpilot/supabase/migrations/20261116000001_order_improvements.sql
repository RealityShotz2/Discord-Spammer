-- Förbättringar av orderflödet:
--  1. Återkommande beställningar sparas i ETT anrop (en transaktion) – inga halvsparade scheman.
--  2. Portalens orderbekräftelse får företagets sidfot och profilfärg.

-- ---------------------------------------------------------------------------
-- 1. Atomär sparning av återkommande beställning (SECURITY INVOKER: RLS och kolumnrättigheter gäller)
-- ---------------------------------------------------------------------------
create or replace function public.save_recurring_order(p jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  rid uuid := nullif(p ->> 'id', '')::uuid;
  org uuid;
  n integer;
  wd smallint[];
begin
  if jsonb_typeof(p -> 'items') is distinct from 'array' or jsonb_array_length(p -> 'items') not between 1 and 100 then
    raise exception 'En återkommande beställning måste ha mellan 1 och 100 rader' using errcode = '22023';
  end if;
  if jsonb_typeof(p -> 'weekdays') = 'array' and jsonb_array_length(p -> 'weekdays') > 0 then
    select array_agg(x::smallint order by x::smallint) into wd from jsonb_array_elements_text(p -> 'weekdays') x;
  end if;

  if rid is null then
    insert into public.recurring_orders (organization_id, customer_id, title, frequency, interval_count, weekdays, day_of_month,
      start_date, end_date, lead_days, delivery_address, customer_reference, notes)
    values ((p ->> 'organization_id')::uuid, (p ->> 'customer_id')::uuid, trim(p ->> 'title'),
      (p ->> 'frequency')::public.recurrence_frequency, coalesce((p ->> 'interval_count')::integer, 1), wd,
      (p ->> 'day_of_month')::smallint, (p ->> 'start_date')::date, nullif(p ->> 'end_date', '')::date,
      coalesce((p ->> 'lead_days')::integer, 2), nullif(trim(p ->> 'delivery_address'), ''),
      nullif(trim(p ->> 'customer_reference'), ''), nullif(trim(p ->> 'notes'), ''))
    returning id, organization_id into rid, org;
  else
    update public.recurring_orders set
      title = trim(p ->> 'title'), frequency = (p ->> 'frequency')::public.recurrence_frequency,
      interval_count = coalesce((p ->> 'interval_count')::integer, 1), weekdays = wd,
      day_of_month = (p ->> 'day_of_month')::smallint, start_date = (p ->> 'start_date')::date,
      end_date = nullif(p ->> 'end_date', '')::date, lead_days = coalesce((p ->> 'lead_days')::integer, 2),
      delivery_address = nullif(trim(p ->> 'delivery_address'), ''),
      customer_reference = nullif(trim(p ->> 'customer_reference'), ''), notes = nullif(trim(p ->> 'notes'), '')
    where id = rid
    returning organization_id into org;
    if org is null then raise exception 'Den återkommande beställningen hittades inte' using errcode = 'P0002'; end if;
    delete from public.recurring_order_items where recurring_order_id = rid;
  end if;

  insert into public.recurring_order_items (organization_id, recurring_order_id, price_list_item_id, sku, description, quantity, unit, unit_price, vat_rate, sort)
  select org, rid, nullif(i.item ->> 'price_list_item_id', '')::uuid, nullif(i.item ->> 'sku', ''), i.item ->> 'description',
         (i.item ->> 'quantity')::numeric, coalesce(nullif(i.item ->> 'unit', ''), 'st'),
         -- Rader från prislistan får alltid aktuellt avtalspris när ordern skapas
         case when nullif(i.item ->> 'price_list_item_id', '') is null then (i.item ->> 'unit_price')::numeric end,
         coalesce((i.item ->> 'vat_rate')::numeric, 25), i.ord
    from jsonb_array_elements(p -> 'items') with ordinality as i(item, ord);
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Inga rader sparades' using errcode = '22023'; end if;
  return rid;
end $$;

revoke all on function public.save_recurring_order(jsonb) from public, anon;
grant execute on function public.save_recurring_order(jsonb) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2. Portalens orderunderlag: sidfot och profilfärg (om planen har egen profilering)
-- ---------------------------------------------------------------------------
create or replace function public.portal_order_document(cust uuid, oid uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare org uuid := public.portal_guard(cust);
begin
  if not exists (select 1 from public.orders where id = oid and customer_id = cust and status <> 'draft') then
    raise exception 'Ordern hittades inte' using errcode = 'P0002';
  end if;
  return (select jsonb_build_object(
    'order', jsonb_build_object('number', o.number, 'status', o.status, 'created_at', o.created_at,
      'requested_delivery_date', o.requested_delivery_date, 'delivery_date', o.delivery_date, 'customer_reference', o.customer_reference,
      'notes_customer', o.notes_customer, 'payment_terms_days', o.payment_terms_days, 'discount_percent', o.discount_percent,
      'subtotal', o.subtotal, 'discount_total', o.discount_total, 'vat_total', o.vat_total, 'total', o.total, 'delivery_address', o.delivery_address),
    'items', coalesce((select jsonb_agg(jsonb_build_object('description', i.description, 'quantity', i.quantity, 'unit', i.unit,
        'unit_price', i.unit_price, 'discount_percent', i.discount_percent, 'vat_rate', i.vat_rate, 'line_total', i.line_total) order by i.sort, i.created_at)
      from public.order_items i where i.order_id = o.id), '[]'::jsonb),
    'organization', jsonb_build_object('name', g.name, 'org_number', g.org_number, 'email', g.email, 'phone', g.phone, 'website', g.website,
      'address', g.address, 'postal_code', g.postal_code, 'city', g.city, 'brand_color', g.brand_color),
    'customer', jsonb_build_object('name', c.name, 'company_name', c.company_name, 'email', c.email, 'address', c.address,
      'postal_code', c.postal_code, 'city', c.city),
    'footer', s.quote_footer,
    'branding', public.has_feature(o.organization_id, 'branding'))
    from public.orders o join public.customers c on c.id = o.customer_id join public.organizations g on g.id = o.organization_id
    join public.organization_settings s on s.organization_id = o.organization_id
   where o.id = oid and o.organization_id = org);
end $$;
