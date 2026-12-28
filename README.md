# Avtoyuma

Avtoyuma məntəqələrində boksun (yuma yerinin) saatını onlayn rezerv etmək üçün backend API: müştəri boş saatı seçir, bir saatı iki maşın tuta bilməz.

API xəritəsi: [API.md](API.md) · Domen forması: [DOMEN.md](DOMEN.md)

Stack: Node.ts 24 · Express 5 · PostgreSQL 18 (Docker Compose) · `pg` · TypeScript 7 (`tsc`, `tsx`).

## İşə salmaq

```bash
npm install
cp .env.example .env
docker compose up -d        # Docker Desktop açıq olmalıdır
npx prisma migrate dev      # cədvəlləri migration-lardan yaradır
npx prisma generate         # src/generated/prisma (Git-də yoxdur)
npx prisma db seed          # db/seed.sql
npm run dev                 # http://localhost:3001
```

DB portu **5434**, API portu **3001** — EventHub (5432, 3000) və Windows-dakı Postgres (5433) ilə toqquşmasın.

## Komandalar

| Komanda | Nə edir |
|---|---|
| `npm run dev` | `tsx watch` — serveri işə salır, fayl dəyişəndə yenidən başladır (tipləri yoxlamır) |
| `npm run typecheck` | `tsc --noEmit` — `src` və `scripts` tiplərini yoxlayır |
| `npm run build` | `tsc` → `dist/*.js` |
| `npm start` | `node dist/app.js` — əvvəl `npm run build` |
| `npm run report` | `scripts/report.ts` — API-dən hesabat (server açıq olmalıdır) |
| `npx tsx scripts/find.ts 2` | `Repository<T>` ilə id-yə görə axtarış |
| `node check-crud.mjs` | Checkpoint 1 — 6 PASS |
| `npm run db:migrate` | `schema.prisma` dəyişəndən sonra: yeni migration + `prisma generate` (data qalır) |
| `npm run db:reset` | bazanı sıfırlayır: bütün migration-lar + seed (**data silinir**) |
| `npx prisma studio` | datanı brauzerdə açır |
| `npx tsx --env-file=.env scripts/prisma-check.ts` | Prisma Client sınağı: `findMany` + `where` + `select` |
| `npm run db:psql` | DB-yə psql ilə qoşulur |

## Quruluş

```
src/
  app.ts                       — Express app, router-lər, middleware sırası
  db/pool.ts                   — Postgres Pool (.env → DATABASE_URL)
  lib/prisma.ts                — PrismaClient (adapter-pg ilə)
  generated/prisma/            — prisma generate yaradır, Git-ə getmir
  routes/                      — URL + method → controller
    washesRouter.ts            — /washes və /washes/:id/bookings
    bookingsRouter.ts          — /bookings/:id
    meRouter.ts                — /me
  controllers/                 — HTTP: req oxuyur, status + JSON. SQL bilmir
  services/                    — qaydalar: default status, PATCH merge, slot yoxlaması. req/res/SQL bilmir
  repositories/                — baza ilə danışan yeganə qat (Prisma Client; stats — pg). Tapılmadı → null, DELETE → boolean
  middleware/
    logger.ts                  — hər request-i consola yazır
    fakeUser.ts                — x-user-id header → req.user (saxta auth, Dərs 22-də JWT)
    validateId.ts              — /:id rəqəm deyilsə 400
    validateWash.ts, validateWashPatch.ts, validateBooking.ts, validateBookingPatch.ts
    notFound.ts                — olmayan route → 404
    errorHandler.ts            — səhv JSON → 400, qalan xətalar → 500
  types/
    wash.ts, booking.ts        — API cavablarının tipləri
    auth.ts, express.d.ts      — AuthUser və Request.user (declaration merging)
prisma/
  schema.prisma                — bazanın forması: Wash → Booking (1:N), Wash ↔ Amenity (M:N), enum-lar, slot qaydası
  migrations/                  — init, wash_created_at
prisma.config.ts               — Prisma CLI konfiqurasiyası (seed əmri də burada)
db/
  seed.sql                     — 4 məntəqə, 5 rezerv
  queries.sql                  — Dərs 8 SELECT/INSERT/UPDATE/DELETE
  joins.sql                    — Dərs 15 INNER JOIN, LEFT JOIN + GROUP BY + COUNT
  fk-check.sql                 — FK yoxlaması: ikisi də xəta verməlidir
  reports.sql                  — Dərs 17: iki JOIN, LEFT JOIN + COUNT/SUM + COALESCE, HAVING, DISTINCT
scripts/
  washesApi.ts                 — request<T>: bütün API request-ləri
  repository.ts                — Repository<T extends { id: number }>
  report.ts, find.ts
postman/                       — Postman collection
check-crud.mjs                 — Checkpoint 1
```

## Hazır endpoint-lər

| Method | URL | Uğur | Xətalar |
|---|---|---|---|
| GET | /washes?city=Baku&status=PENDING&amenity=vacuum (hər biri `amenities` ilə) | 200 | 400 |
| POST | /washes (`amenities: ["vacuum"]` — cütlər də yaranır) | 201 | 400 |
| GET | /washes/:id | 200 | 400, 404 |
| PATCH | /washes/:id (`amenities` dəyişmir → 400) | 200 | 400, 404 |
| DELETE | /washes/:id | 204 | 400, 404, 409 (rezervi var) |
| GET | /washes/:id/stats | 200 | 400, 404 |
| GET | /washes/:id/bookings?date=2026-12-12 (hər rezerv məntəqəsi ilə) | 200 | 400, 404 |
| POST | /washes/:id/bookings | 201 | 400, 404, **409** |
| GET | /bookings/:id (məntəqəsi ilə) | 200 | 400, 404 |
| PATCH | /bookings/:id | 200 | 400, 404, 409 |
| DELETE | /bookings/:id | 204 | 400, 404 |
| GET | /me (header `x-user-id`) | 200 | 401 |

Slot qaydası: eyni məntəqə + boks + vaxt üçün ikinci aktiv rezerv **409** qaytarır (DB-də `bookings_one_car_per_slot` unique index-i).
Rollar (403), `/services` və `/me/bookings` hələ yoxdur — auth dərsindən sonra əlavə olunacaq.
