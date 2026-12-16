-- Avtoyuma · Dərs 15 JOIN-ləri. psql-də işlət: npm run db:psql

-- 1. INNER JOIN + WHERE: Baku-dakı rezervlər — məntəqənin adı ilə
SELECT b.id, b.car_plate, b.starts_at, w.name AS wash
FROM bookings b
INNER JOIN washes w ON w.id = b.wash_id
WHERE w.city = 'Baku'
ORDER BY b.starts_at, b.id;
-- (4 rows): 1, 2, 3 → Yuma 28 · 4 → Clean Car

-- 2. LEFT JOIN + GROUP BY + COUNT: hər məntəqədə neçə aktiv rezerv var
--    Rezervi olmayan məntəqə də görünür — 0 ilə (Sumgayit Pro)
--    CANCELLED şərti ON-dadır, WHERE-də yox: WHERE-də olsa, rezervsiz məntəqə itərdi
SELECT w.id, w.name, COUNT(b.id) AS active_bookings
FROM washes w
LEFT JOIN bookings b ON b.wash_id = w.id AND b.status <> 'CANCELLED'
GROUP BY w.id, w.name
ORDER BY w.id;
-- 1 Yuma 28 2 · 2 Clean Car 1 · 3 Ganja Wash 1 · 4 Sumgayit Pro 0

-- 3. Bonus: ödəniş gözləyən rezervlər — məntəqənin ünvanı ilə
SELECT b.id, b.car_plate, b.price, w.name AS wash, w.address
FROM bookings b
INNER JOIN washes w ON w.id = b.wash_id
WHERE b.status = 'PENDING'
ORDER BY b.id;
-- 2 · 90-XY-777 · Yuma 28 — 5 · 20-GN-321 · Ganja Wash
