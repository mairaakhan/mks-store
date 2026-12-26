-- Run once, after upgrade-admin-portal.sql.
create table if not exists coupons (id text primary key, percent int not null check (percent between 1 and 90), active boolean not null default true);
alter table coupons enable row level security;
create policy admin_coupons on coupons for all using (is_admin()) with check (is_admin());
create or replace function check_coupon(p_code text) returns int language sql stable security definer set search_path = public as
$$ select coalesce((select percent from coupons where id = upper(trim(p_code)) and active), 0) $$;
drop function if exists place_order(text, text, text, jsonb);
create function place_order(p_name text, p_phone text, p_address text, p_items jsonb, p_coupon text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare i jsonb; pr products; q int; unit int; n int; types int; chains int; names text; eng text;
  lines jsonb := '[]'; sum_total int := 0; fee int; new_id uuid;
begin
  if coalesce(trim(p_name),'') = '' or coalesce(trim(p_phone),'') = '' or coalesce(trim(p_address),'') = ''
     or jsonb_array_length(p_items) not between 1 and 30 then raise exception 'Missing order details'; end if;
  for i in select * from jsonb_array_elements(p_items) loop
    q := (i->>'qty')::int;
    if q is null or q not between 1 and 20 then raise exception 'Invalid quantity'; end if;
    if i->>'product_id' is not null then
      update products set stock = stock - q where id = (i->>'product_id')::uuid and active and available and stock >= q returning * into pr;
      if not found then raise exception 'An item is out of stock'; end if;
      unit := coalesce(pr.sale_price, pr.price);
      lines := lines || jsonb_build_object('product_id', pr.id, 'name', pr.name, 'size', i->>'size', 'qty', q, 'price', unit);
    else
      if (select config->>'customEnabled' from settings where id = 1) = 'false' then raise exception 'Customization is closed'; end if;
      select count(*), count(*) filter (where p.kind='type'), count(*) filter (where p.kind='chain'),
             sum(p.price), string_agg(p.name, ', ' order by x.ord)
        into n, types, chains, unit, names
        from jsonb_array_elements_text(i->'parts') with ordinality x(id, ord) join parts p on p.id = x.id::uuid and p.active;
      if n <> jsonb_array_length(i->'parts') or n > 14 or types <> 1 or chains <> 1 then raise exception 'Invalid design'; end if;
      eng := left(trim(coalesce(i->>'engraving','')), 16);
      if eng <> '' then unit := unit + coalesce((select (config->>'engravingFee')::int from settings where id = 1), 300); end if;
      lines := lines || jsonb_build_object('name', 'Custom: ' || names, 'parts', i->'parts', 'engraving', eng, 'size', i->>'size', 'positions', i->'positions', 'qty', q, 'price', unit);
    end if;
    sum_total := sum_total + unit * q;
  end loop;
  select delivery into fee from settings where id = 1;
  sum_total := round(sum_total * (100 - check_coupon(p_coupon)) / 100.0);
  insert into orders (name, phone, address, items, delivery, total)
    values (p_name, p_phone, p_address, lines, fee, sum_total + fee) returning id into new_id;
  return new_id;
end $$;
