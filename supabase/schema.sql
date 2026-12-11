-- ============================================================
-- ديجو · Dejo — Supabase schema
-- شغّلي الملف ده مرة واحدة من SQL Editor، من أوله لآخره.
-- كل جدول فيه restaurant_id، وكل دالة بتاخد p_restaurant (الـ slug)
-- وبتحوّله لمطعم حقيقي جوه الداتابيز. مفيش مطعم بيشوف بيانات مطعم تاني.
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- 1) المطاعم ----------
create table if not exists restaurants (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,          -- نفس اللي في الرابط: /r/dejo
  name_ar     text not null,
  name_en     text not null,
  phone       text,
  address_ar  text,
  address_en  text,
  open_time   time default '12:00',
  close_time  time default '00:00',
  created_at  timestamptz not null default now()
);

-- ---------- 2) الأطباق ----------
create table if not exists dishes (
  id              uuid primary key default gen_random_uuid(),
  restaurant_id   uuid not null references restaurants(id) on delete cascade,
  code            text,                        -- D001
  group_key       text not null,               -- starters | salads | mains | desserts | drinks
  country         text not null,               -- egypt | italy | nigeria ...
  name_ar         text not null,
  name_en         text not null,
  desc_ar         text,
  desc_en         text,
  ingredients     text[] not null default '{}',
  ingredients_en  text[] not null default '{}',
  allergens       text[] not null default '{}',
  tags            text[] not null default '{}',   -- نباتي | فيجان | خالي جلوتين
  price           numeric(10,2) not null,
  currency        text not null default 'EGP',
  calories        int,
  cal_source      text check (cal_source in ('published','estimate')),
  cal_reference   text,
  protein         numeric(6,1),
  carbs           numeric(6,1),
  fat             numeric(6,1),
  sugar           numeric(6,1),
  sodium          numeric(7,1),
  fiber           numeric(6,1),
  satfat          numeric(6,1),
  serving_g       int,
  halal           boolean not null default true,
  halal_note      text default 'حلال — من غير كحول',
  origin_ar       text,
  origin_en       text,
  story_ar        text,
  story_en        text,
  story_src       text,
  src_rest        text,
  src_url         text,
  src_item        text,
  src_kind        text,
  image           text,
  available       boolean not null default true,
  created_at      timestamptz not null default now(),
  unique (restaurant_id, code)
);

create index if not exists dishes_tenant_group_idx on dishes (restaurant_id, group_key, country);
create index if not exists dishes_price_idx        on dishes (restaurant_id, price);
create index if not exists dishes_calories_idx     on dishes (restaurant_id, calories);
create index if not exists dishes_ingredients_idx  on dishes using gin (ingredients);

-- ---------- 3) المواعيد وسعتها ----------
create table if not exists slots (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  slot_date     date not null,
  slot_time     time not null,
  capacity      int  not null default 20,   -- عدد الكراسي في السلوت
  unique (restaurant_id, slot_date, slot_time)
);

-- ---------- 4) الحجوزات ----------
create table if not exists bookings (
  id             uuid primary key default gen_random_uuid(),
  restaurant_id  uuid not null references restaurants(id) on delete cascade,
  customer_name  text not null,
  phone          text not null,
  party_size     int  not null check (party_size between 1 and 20),
  booking_date   date not null,
  booking_time   time not null,
  items          jsonb not null default '[]',   -- [{id, qty, price}]
  total          numeric(10,2) default 0,
  session_id     text,
  remind_me      boolean not null default false,
  reminded_at    timestamptz,
  status         text not null default 'confirmed',
  created_at     timestamptz not null default now()
);

create index if not exists bookings_tenant_date_idx on bookings (restaurant_id, booking_date);
create index if not exists bookings_phone_idx       on bookings (restaurant_id, phone);
create index if not exists bookings_session_idx     on bookings (session_id);

-- ---------- 5) ملف العميل ----------
create table if not exists customer_profiles (
  id                uuid primary key default gen_random_uuid(),
  restaurant_id     uuid not null references restaurants(id) on delete cascade,
  phone             text not null,
  name              text,
  allergies         text[] not null default '{}',
  health_conditions text[] not null default '{}',  -- سكري | ضغط ...
  diet              text[] not null default '{}',  -- نباتي | فيجان | خالي جلوتين
  notes             text,
  updated_at        timestamptz not null default now(),
  unique (restaurant_id, phone)
);

-- ---------- 6) رسايل الشات ----------
create table if not exists chat_messages (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  session_id    text not null,
  role          text not null check (role in ('user','assistant')),
  message       text not null,
  created_at    timestamptz not null default now()
);

create index if not exists chat_session_idx on chat_messages (restaurant_id, session_id, created_at);

-- ============================================================
-- الدوال اللي الـ AI Agent بينده عليها
-- كلها بتاخد p_restaurant = الـ slug وترجّعه لـ restaurant_id جوه الداتابيز.
-- ============================================================

create or replace function restaurant_by_slug(p_slug text)
returns uuid language sql stable as $$
  select id from restaurants where slug = lower(trim(p_slug));
$$;

-- 1) بحث بالكلام: fallback نصي لما Qdrant مش متاح
create or replace function menu_search(
  p_restaurant text,
  p_query      text,
  p_limit      int default 6
) returns table (
  code text, name_ar text, name_en text, price numeric, calories int,
  group_key text, country text, ingredients text[], allergens text[], halal boolean
) language sql stable as $$
  select d.code, d.name_ar, d.name_en, d.price, d.calories, d.group_key, d.country,
         d.ingredients, d.allergens, d.halal
  from dishes d
  where d.restaurant_id = restaurant_by_slug(p_restaurant)
    and d.available
    and (p_query is null or p_query = ''
         or d.name_ar ilike '%' || p_query || '%'
         or d.name_en ilike '%' || p_query || '%'
         or d.desc_ar ilike '%' || p_query || '%'
         or d.desc_en ilike '%' || p_query || '%'
         or exists (select 1 from unnest(d.ingredients) i where i ilike '%' || p_query || '%'))
  order by d.price
  limit greatest(p_limit, 1);
$$;

-- 2) الفلترة بالأرقام والحالة: السعرات، البروتين، السعر، القسم، الحساسية، النظام
create or replace function dishes_query(
  p_restaurant     text,
  p_cuisine        text    default null,   -- egypt | italy | burger ... (اسم الدولة/المطبخ)
  p_max_price      numeric default 999999,
  p_max_calories   int     default 99999,
  p_min_protein    numeric default 0,
  p_exclude_allergen text  default null,   -- مكسرات | سمسم | جلوتين | ألبان ...
  p_diet           text    default null,   -- نباتي | فيجان | خالي جلوتين
  p_health         text    default null,   -- سكري
  p_limit          int     default 8
) returns table (
  code text, name_ar text, name_en text, price numeric, calories int, protein numeric,
  sugar numeric, group_key text, country text, ingredients text[], allergens text[], tags text[]
) language sql stable as $$
  select d.code, d.name_ar, d.name_en, d.price, d.calories, d.protein, d.sugar,
         d.group_key, d.country, d.ingredients, d.allergens, d.tags
  from dishes d
  where d.restaurant_id = restaurant_by_slug(p_restaurant)
    and d.available
    and (p_cuisine is null or d.country = p_cuisine or d.group_key = p_cuisine)
    and d.price <= coalesce(p_max_price, 999999)
    and coalesce(d.calories, 0) <= coalesce(p_max_calories, 99999)
    and coalesce(d.protein, 0) >= coalesce(p_min_protein, 0)
    and (p_exclude_allergen is null or not (p_exclude_allergen = any (d.allergens)))
    and (p_diet is null or p_diet = any (d.tags))
    and (p_health is null or (p_health = 'سكري' and coalesce(d.sugar, 0) <= 10))
  order by d.price
  limit greatest(p_limit, 1);
$$;

-- 3) الزحمة: عدد الحجوزات مقسوم على سعة السلوت
create or replace function check_slots(
  p_restaurant text,
  p_date       date
) returns table (
  slot_time time, capacity int, booked bigint, free_seats int, busy_pct int
) language sql stable as $$
  select s.slot_time, s.capacity,
         count(b.id) as booked,
         greatest(s.capacity - count(b.id), 0)::int as free_seats,
         least(round(100.0 * count(b.id) / greatest(s.capacity, 1)), 100)::int as busy_pct
  from slots s
  left join bookings b
    on b.restaurant_id = s.restaurant_id
   and b.booking_date  = s.slot_date
   and b.booking_time  = s.slot_time
   and b.status = 'confirmed'
  where s.restaurant_id = restaurant_by_slug(p_restaurant)
    and s.slot_date = p_date
  group by s.slot_time, s.capacity
  order by s.slot_time;
$$;

-- 4) الحجز: بيتأكد إن السلوت لسه فيه مكان، وبعدها بيكتب الصف
create or replace function create_booking(
  p_restaurant  text,
  p_name        text,
  p_phone       text,
  p_party_size  int,
  p_date        date,
  p_time        time,
  p_items       jsonb default '[]',
  p_total       numeric default 0,
  p_session_id  text default null,
  p_remind_me   boolean default false
) returns jsonb language plpgsql as $$
declare
  v_restaurant uuid;
  v_capacity   int;
  v_booked     int;
  v_id         uuid;
begin
  v_restaurant := restaurant_by_slug(p_restaurant);
  if v_restaurant is null then
    return jsonb_build_object('error', 'UNKNOWN_RESTAURANT');
  end if;

  select capacity into v_capacity
  from slots
  where restaurant_id = v_restaurant and slot_date = p_date and slot_time = p_time;

  if v_capacity is null then
    return jsonb_build_object('error', 'NO_SLOT');
  end if;

  select coalesce(sum(party_size), 0) into v_booked
  from bookings
  where restaurant_id = v_restaurant and booking_date = p_date
    and booking_time = p_time and status = 'confirmed';

  if v_booked + p_party_size > v_capacity then
    return jsonb_build_object('error', 'SLOT_FULL', 'free_seats', v_capacity - v_booked);
  end if;

  insert into bookings (restaurant_id, customer_name, phone, party_size, booking_date,
                        booking_time, items, total, session_id, remind_me)
  values (v_restaurant, p_name, p_phone, p_party_size, p_date, p_time,
          coalesce(p_items, '[]'::jsonb), coalesce(p_total, 0), p_session_id, p_remind_me)
  returning id into v_id;

  return jsonb_build_object('booking_id', v_id, 'date', p_date, 'time', p_time,
                            'party_size', p_party_size, 'status', 'confirmed');
end;
$$;

-- 5) كارت "طلبك": الحجز اللي اتعمل في نفس الجلسة
create or replace function get_my_booking(
  p_restaurant text,
  p_session_id text
) returns jsonb language sql stable as $$
  select to_jsonb(b) from bookings b
  where b.restaurant_id = restaurant_by_slug(p_restaurant)
    and b.session_id = p_session_id
  order by b.created_at desc
  limit 1;
$$;

-- 6) ملف العميل: بيقرا بالرقم وبيحفظ
create or replace function get_profile(
  p_restaurant text,
  p_phone      text
) returns jsonb language sql stable as $$
  select to_jsonb(p) from customer_profiles p
  where p.restaurant_id = restaurant_by_slug(p_restaurant) and p.phone = p_phone
  limit 1;
$$;

create or replace function save_profile(
  p_restaurant text,
  p_phone      text,
  p_name       text   default null,
  p_allergies  text[] default '{}',
  p_health     text[] default '{}',
  p_diet       text[] default '{}',
  p_notes      text   default null
) returns jsonb language plpgsql as $$
declare v_restaurant uuid;
begin
  v_restaurant := restaurant_by_slug(p_restaurant);
  if v_restaurant is null then
    return jsonb_build_object('error', 'UNKNOWN_RESTAURANT');
  end if;

  insert into customer_profiles (restaurant_id, phone, name, allergies, health_conditions, diet, notes, updated_at)
  values (v_restaurant, p_phone, p_name, coalesce(p_allergies,'{}'), coalesce(p_health,'{}'),
          coalesce(p_diet,'{}'), p_notes, now())
  on conflict (restaurant_id, phone) do update
    set name = coalesce(excluded.name, customer_profiles.name),
        allergies = case when cardinality(excluded.allergies) > 0 then excluded.allergies else customer_profiles.allergies end,
        health_conditions = case when cardinality(excluded.health_conditions) > 0 then excluded.health_conditions else customer_profiles.health_conditions end,
        diet = case when cardinality(excluded.diet) > 0 then excluded.diet else customer_profiles.diet end,
        notes = coalesce(excluded.notes, customer_profiles.notes),
        updated_at = now();

  return jsonb_build_object('ok', true);
end;
$$;

-- ============================================================
-- الصلاحيات: الزائر بيقرا المنيو بس، والكتابة بتبقى من السيرفر
-- ============================================================
alter table restaurants       enable row level security;
alter table dishes            enable row level security;
alter table slots             enable row level security;
alter table bookings          enable row level security;
alter table customer_profiles enable row level security;
alter table chat_messages     enable row level security;

drop policy if exists dishes_public_read on dishes;
create policy dishes_public_read on dishes for select using (available = true);

drop policy if exists restaurants_public_read on restaurants;
create policy restaurants_public_read on restaurants for select using (true);

drop policy if exists slots_public_read on slots;
create policy slots_public_read on slots for select using (true);

-- الحجوزات وملفات العملاء والرسايل: مفيش قراءة من المتصفح.
-- الـ n8n بيستخدم service_role اللي بيتخطى الـ RLS.

-- ============================================================
-- المطعم الأول: ديجو
-- ============================================================
insert into restaurants (slug, name_ar, name_en, phone, address_ar, address_en)
values ('dejo', 'ديجو', 'Dejo', null, null, null)
on conflict (slug) do nothing;

-- مواعيد البداية: كل نص ساعة من 12 الظهر لآخر اليوم، 20 كرسي في السلوت
insert into slots (restaurant_id, slot_date, slot_time, capacity)
select r.id, d::date, t::time, 20
from restaurants r
cross join generate_series(current_date, current_date + 30, interval '1 day') d
cross join generate_series('12:00'::time, '23:30'::time, interval '30 minutes') t
where r.slug = 'dejo'
on conflict (restaurant_id, slot_date, slot_time) do nothing;
