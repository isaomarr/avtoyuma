-- Avtoyuma · washes və bookings cədvəlləri
-- Hər işə salanda cədvəllər sıfırdan yaranır — içindəki data silinir.
-- Silmək: əvvəl child (bookings), sonra parent (washes). Yaratmaq: tərsinə.
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS washes;

-- Avtoyuma məntəqəsi. box_count — neçə maşını eyni anda yuya bilir.
CREATE TABLE washes (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       text    NOT NULL,
  city       text    NOT NULL,
  address    text    NOT NULL,
  box_count  integer NOT NULL CHECK (box_count > 0),
  status     text    NOT NULL DEFAULT 'ACTIVE'
             CHECK (status IN ('PENDING', 'ACTIVE', 'BLOCKED'))
);

-- Rezerv: hansı məntəqə, hansı boks, hansı vaxt, hansı maşın.
-- 1:N — bir məntəqənin çox rezervi var. FK «çox» tərəfdə: wash_id → washes(id).
-- DB rədd edir: olmayan məntəqəyə rezerv, rezervi olan məntəqəni silmək.
CREATE TABLE bookings (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  wash_id    integer       NOT NULL REFERENCES washes(id),
  box        integer       NOT NULL CHECK (box > 0),
  starts_at  timestamptz   NOT NULL,
  car_plate  text          NOT NULL,
  service    text          NOT NULL
             CHECK (service IN ('EXTERIOR', 'FULL', 'INTERIOR')),
  price      numeric(10,2) NOT NULL CHECK (price >= 0),
  status     text          NOT NULL DEFAULT 'PENDING'
             CHECK (status IN ('PENDING', 'PAID', 'COMPLETED', 'CANCELLED'))
);

-- SLOT QAYDASI: eyni məntəqədə, eyni boksda, eyni vaxtda yalnız BİR aktiv rezerv.
-- Ləğv olunmuş (CANCELLED) rezerv saatı tutmur.
-- İkinci INSERT bu index-ə dəyir → pg xətası 23505 → API 409 qaytarır.
CREATE UNIQUE INDEX bookings_one_car_per_slot
  ON bookings (wash_id, box, starts_at)
  WHERE status <> 'CANCELLED';
