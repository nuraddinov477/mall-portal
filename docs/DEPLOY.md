# Deploy

> Boshqa odam shu fayl bo'yicha loyihani noldan ishga tushira olishi va xato chiqsa orqaga qaytara olishi kerak.
> Haqiqiy kalit va parollar bu yerga yozilmaydi.

- **Jonli havola:** https://mall-portal-sigma.vercel.app
- **Hosting:** Vercel Hobby (sayt, admin panel, bot webhook'i, kunlik cron; fra1) va Supabase Free (Postgres, Auth, Storage; Frankfurt)
- **Holatni tekshirish:** `/api/health` → `{"status":"ok","version":"X.Y.Z","database":"ok"}`

**Sayt hozir buzilgan bo'lsa, darrov [3-bo'limga](#3-orqaga-qaytarish-rollback) o'ting.**

## 1. Oddiy deploy (yangi versiya)

1. **Branch va PR.** `main` ga to'g'ridan-to'g'ri commit qilinmaydi. CI (lint, test, build) yashil bo'lsin.
2. **Preview'da ko'rish.** Vercel har PR ga alohida manzil beradi. ⚠️ Preview ham **jonli bazaga** ulangan: u yerda saqlangan narsa haqiqiy saytga chiqadi. Faqat analitika sanalmaydi.
3. **Migration bo'lsa, uni merge'dan oldin push qiling:**
   ```bash
   npx supabase db push --remote --dry-run   # faqat kutilgan fayl chiqishi kerak
   npx supabase db push --remote
   ```
   Bu tartib migration faqat **qo'shsa** to'g'ri (yangi jadval, ustun). Biror narsani **o'chirsa**, teskari: avval undan foydalanmaydigan kod chiqadi, keyin migration.
4. **Merge.** Vercel `main` ni o'zi production'ga chiqaradi (1–2 daqiqa).
5. **Tekshirish:**
   ```bash
   curl -s https://mall-portal-sigma.vercel.app/api/health
   ```
   Versiya yangi, `database` esa `ok` bo'lsin. Keyin telefonda bosh sahifa, qidiruv va botni oching.
6. **Teg va Release** merge commit'ga: `git tag -a vX.Y.Z -m "..."`, `git push origin vX.Y.Z`, `gh release create vX.Y.Z --verify-tag`.

## 2. Noldan ishga tushirish

Kerak: Node.js 22 yoki 24, GitHub, Vercel va Supabase hisoblari, Telegram.

### 2.1. Supabase
1. Yangi loyiha oching, region: **Frankfurt (eu-central-1)**.
2. Jadvallar va demo ma'lumot:
   ```bash
   npm install
   npx supabase login
   npx supabase link --project-ref <loyiha-ref>
   npx supabase db push --remote --include-seed --dry-run
   npx supabase db push --remote --include-seed
   ```
3. **Storage:** `promotions` nomli **public** bucket oching, limit 5 MB, faqat `image/jpeg` va `image/png`. Policy **qo'shmang**: rasmni faqat server yuklaydi. Paneldagi banner va do'kon rasmlari ham shu bucket'ga, `catalog/` papkasiga tushadi. Bu qadam migration'da yo'q, qo'lda qilinadi.
4. **Authentication:** yangi foydalanuvchi ro'yxatdan o'tishini (sign-ups) o'chiring. Xodimni faqat superadmin qo'shadi.

### 2.2. O'zgaruvchilar

| O'zgaruvchi | Vercel muhiti | Qayerdan |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview | Supabase → API Keys |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Production, Preview | Supabase → API Keys (ochiq kalit) |
| `SUPABASE_SECRET_KEY` | Production, Preview | Supabase → API Keys → Secret. **Maxfiy** |
| `CRON_SECRET` | Production | `openssl rand -hex 32`. **Maxfiy** |
| `TELEGRAM_BOT_TOKEN` | Production | @BotFather. **Maxfiy** |
| `TELEGRAM_WEBHOOK_SECRET` | Production | `openssl rand -hex 32`. **Maxfiy** |
| `SITE_URL` | Production | Saytning ochiq manzili, oxirida `/` siz |
| `TELEGRAM_BOT_USERNAME` | Production, Preview | Bot nomi, `@` siz |

Shularning o'zini kompyuterda `.env.local` ga ham yozing (`.env.example` dan nusxa oling). `SUPERADMIN_EMAIL` faqat kompyuterda kerak.
O'zgaruvchi o'zgarsa, u faqat **yangi deploy'dan keyin** ishlaydi.

GitHub → Settings → Secrets and variables → Actions → **Variables**: `NEXT_PUBLIC_SUPABASE_URL` va `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. CI'dagi build ularsiz o'tmaydi.

### 2.3. Vercel
1. GitHub repozitoriysini import qiling, yuqoridagi o'zgaruvchilarni kiriting, Deploy bosing.
2. Region va cron `vercel.json` dan olinadi, alohida sozlash shart emas.
3. `/api/health` ni tekshiring.

### 2.4. Birinchi superadmin
1. Supabase → Authentication → Users → Add user: email va kuchli parol (kamida 12 belgi).
2. Shu email'ni `.env.local` dagi `SUPERADMIN_EMAIL` ga yozing va ishga tushiring:
   ```bash
   node --env-file=.env.local scripts/grant-superadmin.mjs
   ```
3. `/uz/admin` ga kiring. Qolgan xodimlar paneldan qo'shiladi.

### 2.5. Telegram bot
```bash
node scripts/set-telegram-webhook.mjs
```
`setWebhook ok` va `setMyCommands ok` chiqishi kerak. `SITE_URL` yoki webhook secret o'zgarsa, qayta ishga tushiring. Botga `/start` yozib tekshiring.

Node 20 da skriptlarga `--experimental-websocket` kerak, Telegram skripti `fetch failed` bersa, `docs/lessons.md` dagi IPv4 yozuviga qarang.

## 3. Orqaga qaytarish (rollback)

**Avval saytni tiklang, sababini keyin qidiring.**

### 3.1. Sayt yoki bot buzildi: Vercel Instant Rollback (eng tez)
1. Vercel → loyiha → **Production Deployment** → **Instant Rollback**.
2. Oldingi deploy'ni tanlang → **Continue** → **Confirm Rollback**.
3. `/api/health` eski versiyani ko'rsatishini tekshiring. Bir marta emas, **bir necha marta** so'rang: almashganda sayt bir necha soniya goh eski, goh yangi versiyani beradi (mashqda 6–9 soniya).

Bilib qo'ying ([Vercel](https://vercel.com/docs/instant-rollback), 2026-12-22 tekshirildi):
- Hobby tarifida faqat **bitta oldingi** production deploy'ga qaytish mumkin. Undan eskisi uchun 3.2.
- ⚠️ Rollback'dan keyin yangi merge'lar jonli saytga **o'zi chiqmaydi**. Tuzatilgan versiya tayyor bo'lgach, uni Vercel'da qo'lda chiqaring: Production Deployment → **Manage** → yangi deploy → **Confirm** (yoki `vercel promote <deploy-manzili>`). Shundan keyin avtomatik chiqish yana yoqiladi.
- O'zgaruvchilar: qaytarilgan deploy o'zi build qilingan paytdagi qiymatlar bilan ishlaydi. Keyin almashtirilgan kalit unda eski holicha qoladi.
- Rollback'dan oldin ikki versiya orasida migration bor-yo'qligini qarang: `git diff --stat <eski> <yangi> -- supabase`. Bo'lsa, eski kod yangi baza bilan ishlashini avval tekshiring.

- ⚠️ 0.6.0 va undan eski versiya 2FA kodini so'ramaydi, baza esa talab qiladi. Shunday versiyaga qaytsangiz, 2FA ulagan xodim panelda bo'sh sahifa ko'radi. Avval uning 2FA'sini 3.5 dagi skript bilan o'chiring yoki 3.6 dagi SQL'ni ishga tushiring.

### 3.2. Eskiroq versiyaga qaytish: git revert
```bash
git checkout -b fix/revert-pr main
git revert -m 1 <yomon-merge-commit>
```
`VERSION` ni yangi patch versiyaga ko'taring, `CHANGELOG` ga yozing, PR oching, CI yashil bo'lsa merge qiling. Teglarni va `main` tarixini o'chirmang.

### 3.3. Baza
- Rollback **bazani qaytarmaydi**. Shuning uchun migration'lar eski kod ham ishlaydigan qilib yoziladi (faqat qo'shadi).
- Xato migration **yangi migration** bilan tuzatiladi. Push qilingan faylni o'zgartirmang va o'chirmang.
- ⚠️ **Avtomatik nusxa (backup) bor deb hisoblamang.** Supabase kunlik nusxani Pro va undan yuqori tariflar uchun va'da qiladi, bepul loyihaga o'zi nusxa olishni tavsiya qiladi ([Supabase](https://supabase.com/docs/guides/platform/backups), 2026-12-22 tekshirildi). Nusxani xavfli migration'dan oldin va muntazam oling (N5).

**Nusxa olish** (Docker Desktop ishlab tursin, loyiha papkasida). Windows'da WSL ishlatsangiz, avval Docker Desktop → Settings → Resources → WSL integration'da Ubuntu'ni yoqing, aks holda `docker` buyrug'i Ubuntu'da topilmaydi. Tekshirish: `docker ps` xatosiz ishlasin.
```bash
umask 077
B=~/mall-backup/$(date +%F); mkdir -p "$B"; echo "$B"
npx supabase db dump --remote -f "$B/schema.sql"
npx supabase db dump --remote --data-only --use-copy --schema public -f "$B/data.sql"
npx supabase db dump --remote --data-only --use-copy --schema auth -f "$B/auth.sql"
ls -lh "$B"
```
⚠️ **Uchala fayl ham 0 baytdan katta ekanini tekshiring.** Buyruq xato bersa ham bo'sh fayl qoladi va nusxa bordek ko'rinadi. 2026-12-24 da `schema.sql` birinchi urinishda `EAUTHQUERY` xatosi bilan 0 bayt chiqdi. Taxminiy sabab: Docker obrazi uzoq yuklanguncha vaqtinchalik login eskirgan. O'sha buyruqni qayta ishga tushirish yetdi.

`data.sql` da sayt ma'lumoti, `auth.sql` da xodimlar login'i. Ularda shaxsiy ma'lumot bor (Telegram ID, email, parol xeshi): repozitoriyga **qo'ymang**, hech kimga yubormang. Storage'dagi rasmlar nusxaga kirmaydi.

**Tiklash sinovi** (kompyuterdagi bo'sh bazaga, jonli bazaga tegmaydi):
```bash
npx supabase db start
npx supabase db reset --no-seed
L=postgresql://postgres:postgres@127.0.0.1:54322/postgres
psql "$L" -v ON_ERROR_STOP=1 --single-transaction -f "$B/data.sql"
psql "$L" -c "select (select count(*) from shops) shops, (select count(*) from promotions) promotions, (select count(*) from staff) staff, (select count(*) from audit_log) audit_log;"
npx supabase stop --no-backup
```
`select` ni Supabase → SQL Editor'da ham ishga tushiring: sonlar nusxa olingan paytdagi bilan bir xil bo'lsin. ⚠️ `db reset` ga hech qachon `--remote` qo'shmang: u jonli bazani o'chiradi.

### 3.4. Kalit sizib chiqdi
1. Kalitni o'sha joyning o'zida almashtiring: Supabase → API Keys, yoki @BotFather → `/revoke`.
2. Vercel'da yangi qiymatni yozing va qayta deploy qiling. Bot tokeni yoki webhook secret bo'lsa, 2.5 ni takrorlang.
3. Git tarixidan o'chirish yetarli emas, eski kalitni albatta bekor qiling.

### 3.5. Xodim 2FA telefonini yo'qotdi
**Superadmin bor bo'lsa:** panel → Kirish huquqlari → xodim qatori → "Telefonini yo'qotdimi?" → o'chirish. Avval xodimning o'zi so'rayotganini qo'ng'iroq qilib aniqlang.

**Superadminning o'zi qulflanib qolsa** (yagona superadmin), favqulodda skript. U `.env.local` dagi maxfiy kalit bilan ishlaydi, `npm install` ham shart emas:
```bash
node --env-file=.env.local scripts/reset-2fa.mjs xodim@example.com             # faqat ko'rsatadi
node --env-file=.env.local scripts/reset-2fa.mjs xodim@example.com --confirm   # 2FA'ni o'chiradi
```
1. Birinchi buyruq qaysi baza va nechta 2FA borligini ko'rsatadi, hech narsani o'zgartirmaydi. `Database:` qatori jonli loyihaniki ekanini tekshiring.
2. Ikkinchisi `Done` deb yozsin. Parol o'zgarmaydi, jurnalga "tizim" nomidan yoziladi.
3. Parol bilan kiring va yangi telefonni panelda ulang ("Ikki bosqichli kirish").

Yo'qolgan telefonda panel ochiq qolgan yoki parol ham begona qo'lga tushgan bo'lishi mumkin: parolni darrov almashtiring va yangi telefonni shu zahoti ulang, ulash boshqa qurilmalardagi kodsiz sessiyalarni yopadi. Ungacha eski sessiya ko'pi bilan 1 soat ishlashi mumkin; xavf katta bo'lsa, "Huquqni olish" tugmasi hammasini darrov to'xtatadi. Kod so'ralganda "Juda ko'p urinish" qayta-qayta chiqsa, demak parolni kimdir biladi: uni almashtiring. Maxfiy kalit ham yo'q bo'lsa, oxirgi yo'l Supabase hisobi: uning paroli va o'z 2FA'sini alohida joyda saqlang.

### 3.6. Bazadagi 2FA tekshiruvini qaytarish
Migration'dan keyin xodimlar panelda ma'lumotni ko'rmay qolsa: Supabase → SQL Editor'da `supabase/rollback/20261226160000_second_factor.sql` ni to'liq ishga tushiring. U faqat ikki funksiyani 0.6.0 holiga qaytaradi, ma'lumotga tegmaydi. Panel kodni baribir so'raydi, chunki uning tekshiruvi alohida. Keyin shu SQL'ni yangi migration qilib ham qo'shing, aks holda fayllar va baza farq qilib qoladi.

## 4. Nima sinalgan, nima yo'q
| Qadam | Holat |
|---|---|
| 1-bo'lim: oddiy deploy, migration, teg | Sinalgan: 0.1.0–0.4.1 |
| 2-bo'lim: noldan ishga tushirish | Qismlari bajarilgan, bir boshdan to'liq takrorlanmagan |
| 3.1: Instant Rollback va qaytarish | Sinalgan, 2026-12-24: 0.5.0 → 0.4.2 → 0.5.0. Qaytarish Confirm'dan keyin 1 daqiqadan kam oldi (ko'pi bilan 37 soniya); rollback'ning o'zi qancha olgani o'lchanmadi. Eski versiya ~5 daqiqa jonli turdi, baza bilan ishladi |
| 3.1: qaytargandan keyin merge'lar yana o'zi chiqishi | Sinalgan, 2026-12-24: PR #23 merge'idan (`63826ff`) 33 soniya keyin jonli sayt yangi build'ga o'zi o'tdi |
| 3.3: nusxa olish va `data.sql` ni tiklash | Sinalgan, 2026-12-24: lokal bazada shops 12, promotions 8, staff 1, audit_log 273, nusxadagi bilan bir xil |
| 3.5: panel tugmasi va favqulodda skript | Sinalgan, 2026-12-26, **faqat lokal bazada**: qulflangan hisob parol bilan ochildi |
| 3.6: 2FA tekshiruvini qaytaradigan SQL | Sinalgan, 2026-12-26, test bazasida: funksiyalar 0.6.0 dagi bilan bir xil bo'ldi |
| 3.3: `auth.sql` (xodimlar login'i) ni tiklash | **Hali sinalmagan**, faqat nusxasi olingan |

## 5. Haqiqiy markazga topshirishdan oldin
- Vercel Hobby tijorat uchun emas: pullik tarif yoki boshqa hosting kerak (`RESEARCH.md` 3.2, savol 14).
- Demo do'kon va aksiyalarni, sinov analitikasini o'chirish (savol 37).
- Rozilik matnini yurist tekshirishi (savol 32).
- Avtomatik baza nusxasi va testlar uchun alohida baza.
