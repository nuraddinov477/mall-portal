-- Stage 1.3: demo data. The mall, shops, phones and addresses are invented
-- (OPEN_QUESTIONS 2 and 10). Safe to run again: rows are matched by their
-- unique keys and updated, nothing outside the demo rows is deleted.
--
-- Phones use operator code 00, which does not exist in Uzbekistan, so a
-- tap on "call" never reaches a real person. Telegram is left empty for the
-- same reason (OPEN_QUESTIONS 35).
--
-- Load into the live database:
--   npx supabase db push --remote --include-seed --dry-run   (check first)
--   npx supabase db push --remote --include-seed

-- Floors: map_shape_id values below must exist in these SVG files (tests/db/seed.test.ts).
insert into public.floors (level, name_uz, name_ru, svg_path) values
  (1, '1-qavat', '1 этаж', '/maps/floor-1.svg'),
  (2, '2-qavat', '2 этаж', '/maps/floor-2.svg')
on conflict (level) do update set
  name_uz = excluded.name_uz, name_ru = excluded.name_ru, svg_path = excluded.svg_path;

-- The 6 home page sections (F2), in display order.
insert into public.categories (slug, name_uz, name_ru, sort_order) values
  ('erkaklar',   'Erkaklar',   'Мужчинам',  1),
  ('ayollar',    'Ayollar',    'Женщинам',  2),
  ('bolalar',    'Bolalar',    'Детям',     3),
  ('oyoq-kiyim', 'Oyoq kiyim', 'Обувь',     4),
  ('kosmetika',  'Kosmetika',  'Косметика', 5),
  ('boshqalar',  'Boshqalar',  'Другое',    6)
on conflict (slug) do update set
  name_uz = excluded.name_uz, name_ru = excluded.name_ru, sort_order = excluded.sort_order;

-- 12 shops, 6 per floor. name_alt is the name in the other alphabet (F7: "кадам" finds Qadam).
insert into public.shops (
  slug, name, name_alt, keywords, description_uz, description_ru,
  location_uz, location_ru, floor_id, map_shape_id, opens_at, closes_at, phone, image_path
)
select s.slug, s.name, s.name_alt, s.keywords, s.description_uz, s.description_ru,
       s.location_uz, s.location_ru, f.id, s.map_shape_id, s.opens_at::time, s.closes_at::time,
       s.phone, '/shops/' || s.slug || '.webp'
from (values
  ('moda-line', 'Moda Line', 'Мода Лайн',
   array['ko''ylak', 'yubka', 'bluzka', 'платье', 'юбка', 'блузка'],
   'Ayollar kiyimi: ko''ylak, yubka va bluzkalar.', 'Женская одежда: платья, юбки и блузки.',
   '1-qavat, kirishning ro''parasida, chap burchakda', '1 этаж, напротив входа, в левом углу',
   1, 'shop-101', '10:00', '22:00', '+998000000101'),
  ('gentleman', 'Gentleman', 'Джентльмен',
   array['kostyum', 'ko''ylak', 'shim', 'galstuk', 'костюм', 'рубашка', 'брюки', 'галстук'],
   'Erkaklar kiyimi: kostyum, ko''ylak va shimlar.', 'Мужская одежда: костюмы, рубашки и брюки.',
   '1-qavat, eskalatorning ro''parasida', '1 этаж, напротив эскалатора',
   1, 'shop-102', '10:00', '22:00', '+998000000102'),
  ('qadam', 'Qadam', 'Кадам',
   array['poyabzal', 'tufli', 'krossovka', 'etik', 'обувь', 'туфли', 'кроссовки', 'сапоги'],
   'Kattalar uchun oyoq kiyim: tufli, krossovka va etiklar.', 'Обувь для взрослых: туфли, кроссовки и сапоги.',
   '1-qavat, lift yonida, o''ng burchakda', '1 этаж, у лифта, в правом углу',
   1, 'shop-103', '10:00', '22:00', '+998000000103'),
  ('gul-kosmetik', 'Gul Kosmetik', 'Гуль Косметик',
   array['pomada', 'krem', 'bo''yanish', 'помада', 'крем', 'макияж'],
   'Kosmetika va teri parvarishi.', 'Косметика и уход за кожей.',
   '1-qavat, hojatxona yonida', '1 этаж, рядом с туалетом',
   1, 'shop-104', '10:00', '22:00', '+998000000104'),
  ('kichkintoy', 'Kichkintoy', 'Кичкинтой',
   array['o''yinchoq', 'bolalar kiyimi', 'игрушки', 'детская одежда'],
   'Bolalar kiyimi va o''yinchoqlar.', 'Детская одежда и игрушки.',
   '1-qavat, asosiy kirishdan chapda', '1 этаж, слева от главного входа',
   1, 'shop-105', '10:00', '22:00', '+998000000105'),
  ('kofe-burchak', 'Kofe Burchak', 'Кофе Бурчак',
   array['kofe', 'choy', 'desert', 'кофе', 'чай', 'десерт'],
   'Kofe, choy va desertlar.', 'Кофе, чай и десерты.',
   '1-qavat, asosiy kirishdan o''ngda', '1 этаж, справа от главного входа',
   1, 'shop-106', '09:00', '23:00', '+998000000106'),
  ('sport-pro', 'Sport Pro', 'Спорт Про',
   array['sport', 'krossovka', 'futbolka', 'спорт', 'кроссовки', 'футболка'],
   'Sport kiyimi va krossovkalar.', 'Спортивная одежда и кроссовки.',
   '2-qavat, chap burchakda', '2 этаж, в левом углу',
   2, 'shop-201', '10:00', '22:00', '+998000000201'),
  ('kids-step', 'Kids Step', 'Кидс Степ',
   array['bolalar poyabzali', 'krossovka', 'детская обувь', 'кроссовки'],
   'Bolalar oyoq kiyimi.', 'Детская обувь.',
   '2-qavat, eskalatorning ro''parasida', '2 этаж, напротив эскалатора',
   2, 'shop-202', '10:00', '22:00', '+998000000202'),
  ('elegant', 'Elegant', 'Элегант',
   array['ko''ylak', 'kechki libos', 'платье', 'вечернее платье'],
   'Ayollar uchun kechki liboslar.', 'Вечерние платья для женщин.',
   '2-qavat, lift yonida', '2 этаж, у лифта',
   2, 'shop-203', '10:00', '22:00', '+998000000203'),
  ('atir-olami', 'Atir Olami', 'Атир Олами',
   array['atir', 'parfyum', 'духи', 'парфюм'],
   'Atirlar va parfyumeriya.', 'Духи и парфюмерия.',
   '2-qavat, hojatxona yonida', '2 этаж, рядом с туалетом',
   2, 'shop-204', '10:00', '22:00', '+998000000204'),
  ('telefon-markaz', 'Telefon Markaz', 'Телефон Марказ',
   array['telefon', 'smartfon', 'quloqchin', 'chexol', 'телефон', 'смартфон', 'наушники', 'чехол'],
   'Telefonlar va aksessuarlar.', 'Телефоны и аксессуары.',
   '2-qavat, eskalatordan chiqishda', '2 этаж, у выхода с эскалатора',
   2, 'shop-205', '10:00', '22:00', '+998000000205'),
  ('kitob-uyi', 'Kitob Uyi', 'Китоб Уйи',
   array['kitob', 'daftar', 'ruchka', 'книги', 'тетрадь', 'ручка'],
   'Kitoblar, shu jumladan bolalar kitoblari, va kanselyariya.', 'Книги, в том числе детские, и канцтовары.',
   '2-qavat, o''ng burchakda', '2 этаж, в правом углу',
   2, 'shop-206', '10:00', '22:00', '+998000000206')
) as s (slug, name, name_alt, keywords, description_uz, description_ru,
        location_uz, location_ru, level, map_shape_id, opens_at, closes_at, phone)
join public.floors f on f.level = s.level
on conflict (slug) do update set
  name = excluded.name, name_alt = excluded.name_alt, keywords = excluded.keywords,
  description_uz = excluded.description_uz, description_ru = excluded.description_ru,
  location_uz = excluded.location_uz, location_ru = excluded.location_ru,
  floor_id = excluded.floor_id, map_shape_id = excluded.map_shape_id,
  opens_at = excluded.opens_at, closes_at = excluded.closes_at,
  phone = excluded.phone, image_path = excluded.image_path;

-- Sections of each demo shop. Some shops are in two sections (F9).
-- The demo shops' old links are replaced, so a removed link really goes away.
delete from public.shop_categories
where shop_id in (select id from public.shops where slug in (
  'moda-line', 'gentleman', 'qadam', 'gul-kosmetik', 'kichkintoy', 'kofe-burchak',
  'sport-pro', 'kids-step', 'elegant', 'atir-olami', 'telefon-markaz', 'kitob-uyi'));

insert into public.shop_categories (shop_id, category_id)
select s.id, c.id
from (values
  ('moda-line', 'ayollar'),
  ('gentleman', 'erkaklar'),
  ('qadam', 'oyoq-kiyim'),
  ('gul-kosmetik', 'kosmetika'),
  ('kichkintoy', 'bolalar'),
  ('kofe-burchak', 'boshqalar'),
  ('sport-pro', 'erkaklar'),
  ('sport-pro', 'oyoq-kiyim'),
  ('kids-step', 'bolalar'),
  ('kids-step', 'oyoq-kiyim'),
  ('elegant', 'ayollar'),
  ('atir-olami', 'kosmetika'),
  ('telefon-markaz', 'boshqalar'),
  ('kitob-uyi', 'boshqalar'),
  ('kitob-uyi', 'bolalar')
) as l (shop_slug, category_slug)
join public.shops s on s.slug = l.shop_slug
join public.categories c on c.slug = l.category_slug;

-- The mall itself: exactly one row (F3, F36).
insert into public.mall_info (id, name_uz, name_ru, address_uz, address_ru, phone, opens_at, closes_at)
values (true, 'Demo savdo markazi', 'Демо торговый центр',
        'Toshkent sh., Namuna ko''chasi, 1', 'г. Ташкент, ул. Намуна, 1',
        '+998000000001', '10:00', '22:00')
on conflict (id) do update set
  name_uz = excluded.name_uz, name_ru = excluded.name_ru,
  address_uz = excluded.address_uz, address_ru = excluded.address_ru,
  phone = excluded.phone, opens_at = excluded.opens_at, closes_at = excluded.closes_at;

-- Two QR codes, so Stage 3 can count them apart (F32).
insert into public.qr_codes (slug, name) values
  ('kirish', 'Asosiy kirish'),
  ('lift-1', '1-qavat lifti')
on conflict (slug) do update set name = excluded.name;
