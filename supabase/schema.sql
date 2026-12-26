create table admins (user_id uuid primary key references auth.users on delete cascade);
create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from admins where user_id = auth.uid()) $$;
create table products (
  id uuid primary key default gen_random_uuid(), name text not null, description text default '',
  category text not null, gender text not null default 'Unisex', material text default '', sizes text default '',
  price int not null check (price > 0), sale_price int check (sale_price > 0 and sale_price < price),
  stock int not null default 0 check (stock >= 0), images text[] not null default '{}',
  active boolean not null default true, created_at timestamptz default now());
create table parts (id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('type','chain','charm')),
  name text not null, price int not null check (price >= 0), glyph text default '✦', category text default '', sizes text default '', color text default '', images text[] not null default '{}');
create table settings (id int primary key check (id = 1), banner text default '', delivery int not null default 250 check (delivery >= 0));
create table orders (id uuid primary key default gen_random_uuid(), name text not null, phone text not null, address text not null,
  items jsonb not null, delivery int not null, total int not null,
  status text not null default 'New' check (status in ('New','Confirmed','Shipped','Delivered','Cancelled')),
  created_at timestamptz default now());

alter table admins enable row level security;
alter table products enable row level security;
alter table parts enable row level security;
alter table settings enable row level security;
alter table orders enable row level security;
create policy read_products on products for select using (active or is_admin());
create policy admin_products on products for all using (is_admin()) with check (is_admin());
create policy read_parts on parts for select using (true);
create policy admin_parts on parts for all using (is_admin()) with check (is_admin());
create policy read_settings on settings for select using (true);
create policy admin_settings on settings for all using (is_admin()) with check (is_admin());
create policy admin_orders on orders for all using (is_admin()) with check (is_admin());

-- Prices and stock are decided here, never by the browser.
create function place_order(p_name text, p_phone text, p_address text, p_items jsonb) returns uuid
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
      update products set stock = stock - q where id = (i->>'product_id')::uuid and active and stock >= q returning * into pr;
      if not found then raise exception 'An item is out of stock'; end if;
      unit := coalesce(pr.sale_price, pr.price);
      lines := lines || jsonb_build_object('product_id', pr.id, 'name', pr.name, 'size', i->>'size', 'qty', q, 'price', unit);
    else
      select count(*), count(*) filter (where p.kind='type'), count(*) filter (where p.kind='chain'),
             sum(p.price), string_agg(p.name, ', ' order by x.ord)
        into n, types, chains, unit, names
        from jsonb_array_elements_text(i->'parts') with ordinality x(id, ord) join parts p on p.id = x.id::uuid;
      if n <> jsonb_array_length(i->'parts') or n > 14 or types <> 1 or chains <> 1 then raise exception 'Invalid design'; end if;
      eng := left(trim(coalesce(i->>'engraving','')), 16);
      if eng <> '' then unit := unit + 300; end if;
      lines := lines || jsonb_build_object('name', 'Custom: ' || names, 'parts', i->'parts', 'engraving', eng, 'size', i->>'size', 'positions', i->'positions', 'qty', q, 'price', unit);
    end if;
    sum_total := sum_total + unit * q;
  end loop;
  select delivery into fee from settings where id = 1;
  insert into orders (name, phone, address, items, delivery, total)
    values (p_name, p_phone, p_address, lines, fee, sum_total + fee) returning id into new_id;
  return new_id;
end $$;

create function restock() returns trigger language plpgsql security definer set search_path = public as $$
declare i jsonb; dir int;
begin
  if (old.status = 'Cancelled') = (new.status = 'Cancelled') then return new; end if;
  dir := case when new.status = 'Cancelled' then 1 else -1 end;
  for i in select * from jsonb_array_elements(new.items) loop
    update products set stock = stock + dir * (i->>'qty')::int where id = (i->>'product_id')::uuid;
  end loop;
  return new;
end $$;
create trigger restock before update of status on orders for each row execute function restock();

insert into storage.buckets (id, name, public) values ('products', 'products', true);
create policy admin_images on storage.objects for all to authenticated
  using (bucket_id = 'products' and is_admin()) with check (bucket_id = 'products' and is_admin());

insert into settings values (1, 'Design your own charm jewellery', 250);
insert into parts (kind, name, price, glyph, category, sizes, color) values
 ('type','Necklace',600,'','','',''),
 ('type','Bracelet',400,'','','',''),
 ('type','Anklet',350,'','','',''),
 ('type','Ring',300,'','','',''),
 ('type','Earrings',500,'','','',''),
 ('chain','Gold cable',1200,'','Necklace','16 in, 18 in, 20 in',''),
 ('chain','Silver snake',900,'','Necklace','16 in, 18 in, 20 in',''),
 ('chain','Gold paperclip',1200,'','Necklace','16 in, 18 in, 20 in',''),
 ('chain','Gold link',1200,'','Bracelet','6 in, 7 in, 8 in',''),
 ('chain','Silver bangle',900,'','Bracelet','6 in, 7 in, 8 in',''),
 ('chain','Gold anklet',1200,'','Anklet','9 in, 10 in',''),
 ('chain','Silver anklet',900,'','Anklet','9 in, 10 in',''),
 ('chain','Gold band',1200,'','Ring','6, 7, 8, 9',''),
 ('chain','Silver band',900,'','Ring','6, 7, 8, 9',''),
 ('chain','Gold drops',1200,'','Earrings','Small, Medium',''),
 ('chain','Silver drops',900,'','Earrings','Small, Medium',''),
 ('charm','Heart',450,'♥','','',''),
 ('charm','Star',400,'★','','',''),
 ('charm','Moon',400,'☾','','',''),
 ('charm','Flower',500,'✿','','',''),
 ('charm','Butterfly',550,'ʚɞ','','',''),
 ('charm','Emerald',500,'●','','','#1f9d63'),
 ('charm','Ruby',500,'●','','','#c4123f'),
 ('charm','Sapphire',500,'●','','','#2450b5'),
 ('charm','Pearl',450,'●','','','#e8dcc0');
