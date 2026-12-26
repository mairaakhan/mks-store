-- Admin portal upgrade. Run once, after schema.sql (and upgrade-jewelry-lab.sql if you needed it).
alter table products add column if not exists subcategory text default '', add column if not exists sku text default '', add column if not exists badge text default '',
  add column if not exists available boolean not null default true, add column if not exists placements text[] not null default '{}',
  add column if not exists cutout text default '', add column if not exists charm_chain text default '', add column if not exists charm_only text default '';
alter table parts add column if not exists active boolean not null default true;
alter table settings add column if not exists config jsonb not null default '{}';
create table if not exists categories (id uuid primary key default gen_random_uuid(), name text not null, parent text default '', sort int default 0, active boolean not null default true);
alter table categories enable row level security;
create policy read_categories on categories for select using (true);
create policy admin_categories on categories for all using (is_admin()) with check (is_admin());
insert into categories (name, sort) values ('Necklaces',0),('Rings',1),('Bracelets',2),('Anklets',3),('Earrings',4),('Charms',5);
create or replace function place_order(p_name text, p_phone text, p_address text, p_items jsonb) returns uuid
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
  insert into orders (name, phone, address, items, delivery, total)
    values (p_name, p_phone, p_address, lines, fee, sum_total + fee) returning id into new_id;
  return new_id;
end $$;
