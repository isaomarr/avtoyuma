-- Avtoyuma · washes, bookings, amenities, wash_amenities cədvəlləri
-- Hər işə salanda cədvəllər sıfırdan yaranır — içindəki data silinir.
-- Silmək: əvvəl child (bookings, wash_amenities), sonra parent. Yaratmaq: tərsinə.
DROP TABLE IF EXISTS wash_amenities;
DROP TABLE IF EXISTS amenities;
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

-- İmkan: tozsoran, quruducu, kartla ödəniş... Ad unikaldır.
CREATE TABLE amenities (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL UNIQUE
);

-- M:N — bir məntəqənin çox imkanı var, bir imkan çox məntəqədə olur.
-- Junction table: bir sətir — bir (məntəqə, imkan) cütü.
-- PRIMARY KEY (wash_id, amenity_id): eyni cüt ikinci dəfə yazılmır.
-- ON DELETE CASCADE: məntəqə silinəndə onun cütləri də silinir (rezervlər isə silməyə qoymur).
CREATE TABLE wash_amenities (
  wash_id     integer NOT NULL REFERENCES washes(id) ON DELETE CASCADE,
  amenity_id  integer NOT NULL REFERENCES amenities(id),
  PRIMARY KEY (wash_id, amenity_id)
);
