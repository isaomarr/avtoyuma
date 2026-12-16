-- Avtoyuma · 4 wash, 5 booking. id-ni DB verir (bu sırayla).
-- Wash 4 (Sumgayit Pro) — PENDING, rezervi yoxdur.
INSERT INTO washes (name, city, address, box_count, status)
VALUES
  ('Yuma 28',      'Baku',     'Narimanov, Tabriz str. 5',     2, 'ACTIVE'),
  ('Clean Car',    'Baku',     'Yasamal, Sharifzade str. 12',  3, 'ACTIVE'),
  ('Ganja Wash',   'Ganja',    'Ataturk ave. 40',              2, 'ACTIVE'),
  ('Sumgayit Pro', 'Sumgayit', '9th district, Sulh str. 3',    1, 'PENDING');

-- Booking 3 — CANCELLED: o saat (wash 1, box 1, 08:00) boşdur.
INSERT INTO bookings (wash_id, box, starts_at, car_plate, service, price, status)
VALUES
  (1, 1, '2026-12-12T07:00:00.000Z', '10-AB-123', 'FULL',     25, 'PAID'),
  (1, 2, '2026-12-12T07:00:00.000Z', '90-XY-777', 'EXTERIOR', 15, 'PENDING'),
  (1, 1, '2026-12-12T08:00:00.000Z', '77-ZZ-001', 'INTERIOR', 20, 'CANCELLED'),
  (2, 1, '2026-12-13T10:00:00.000Z', '99-QQ-555', 'FULL',     30, 'COMPLETED'),
  (3, 2, '2026-12-14T06:00:00.000Z', '20-GN-321', 'EXTERIOR', 12, 'PENDING');
