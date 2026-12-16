-- Avtoyuma · Dərs 8 query-ləri. psql-də işlət: npm run db:psql
-- Sonda: \q → npm run db:reset (data əvvəlki halına qayıdır)

-- 1. Baku-dakı məntəqələr: name və box_count, boksu çox olan birinci
SELECT name, box_count
FROM washes
WHERE city = 'Baku'
ORDER BY box_count DESC;
-- Clean Car 3 · Yuma 28 2

-- 2. Ödəniş gözləyən rezervlər: car_plate, starts_at, price — ən tez birinci
SELECT car_plate, starts_at, price
FROM bookings
WHERE status = 'PENDING'
ORDER BY starts_at;
-- 90-XY-777 · 20-GN-321

-- 3. 20 AZN-dən baha rezervlər: id, service, price — bahadan ucuza
SELECT id, service, price
FROM bookings
WHERE price > 20
ORDER BY price DESC;
-- 4 FULL 30.00 · 1 FULL 25.00

-- 4. Yeni məntəqə
INSERT INTO washes (name, city, address, box_count, status)
VALUES ('Shine Auto', 'Baku', 'Khatai, Babek ave. 20', 2, 'PENDING');
-- INSERT 0 1 → id 5

-- 5. Sumgayit Pro təsdiqləndi
UPDATE washes SET status = 'ACTIVE' WHERE id = 4;
-- UPDATE 1

-- 6. Shine Auto-nu sil
DELETE FROM washes WHERE id = 5;
-- DELETE 1
