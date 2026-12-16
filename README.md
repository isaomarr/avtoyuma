# Avtoyuma

Avtoyuma məntəqələrində boksun (yuma yerinin) saatını onlayn rezerv etmək üçün backend API: müştəri boş saatı seçir, bir saatı iki maşın tuta bilməz.

API xəritəsi: [API.md](API.md) · Domen forması: [DOMEN.md](DOMEN.md)

Stack: Node.js 24 · Express 5 · PostgreSQL 18 (Docker Compose) · `pg` · TypeScript (yalnız `src/types`).

## İşə salmaq

```bash
npm install
cp .env.example .env
docker compose up -d        # Docker Desktop açıq olmalıdır
npm run db:reset            # cədvəlləri yaradır və seed data yazır
npm run dev                 # http://localhost:3001
```

DB portu **5434**, API portu **3001** — EventHub (5432, 3000) və Windows-dakı Postgres (5433) ilə toqquşmasın.

## Komandalar

| Komanda | Nə edir |
|---|---|
| `npm run dev` | serveri işə salır, fayl dəyişəndə yenidən başladır |
| `npm start` | serveri işə salır |
| `npm run typecheck` | `src/types/*.ts` tiplərini yoxlayır |
| `npm run db:reset` | `db/schema.sql` + `db/seed.sql` |
| `npm run db:psql` | DB-yə psql ilə qoşulur |

## Quruluş

```
src/
  app.js                       — Express app, router-lər, middleware sırası
  db/pool.js                   — Postgres Pool (.env → DATABASE_URL)
  routes/washesRouter.js       — /washes və /washes/:id/bookings
  routes/bookingsRouter.js     — /bookings/:id
  controllers/washesController.js
  controllers/bookingsController.js
  middleware/logger.js         — hər request-i consola yazır
  middleware/validateId.js     — /:id rəqəm deyilsə 400
  middleware/validateWash.js        — POST /washes body-si
  middleware/validateWashPatch.js   — PATCH /washes/:id body-si
  middleware/validateBooking.js     — POST /washes/:id/bookings body-si
  middleware/validateBookingPatch.js — PATCH /bookings/:id body-si
  middleware/notFound.js       — olmayan route → 404
  middleware/errorHandler.js   — səhv JSON → 400, qalan xətalar → 500
  types/wash.ts, booking.ts    — API cavablarının tipləri (TS)
db/
  schema.sql                   — washes, bookings + slot qaydası (unique index)
  seed.sql                     — 4 məntəqə, 5 rezerv
```

## Hazır endpoint-lər

| Method | URL | Uğur | Xətalar |
|---|---|---|---|
| GET | /washes?city=Baku | 200 | — |
| POST | /washes | 201 | 400 |
| GET | /washes/:id | 200 | 400, 404 |
| PATCH | /washes/:id | 200 | 400, 404 |
| DELETE | /washes/:id | 204 | 400, 404 |
| GET | /washes/:id/bookings?date=2026-12-12 | 200 | 400, 404 |
| POST | /washes/:id/bookings | 201 | 400, 404, **409** |
| GET | /bookings/:id | 200 | 400, 404 |
| PATCH | /bookings/:id | 200 | 400, 404, 409 |
| DELETE | /bookings/:id | 204 | 400, 404 |

Slot qaydası: eyni məntəqə + boks + vaxt üçün ikinci aktiv rezerv **409** qaytarır (DB-də `bookings_one_car_per_slot` unique index-i).
Rollar (401/403), `/services` və `/me/...` hələ yoxdur — auth dərsindən sonra əlavə olunacaq.
