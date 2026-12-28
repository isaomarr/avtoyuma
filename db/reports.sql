-- Avtoyuma · Dərs 17 hesabatları. psql-də işlət: npm run db:psql

-- 1. İki JOIN: tozsoranı (vacuum) olan məntəqələr
--    Yol junction table-dan keçir: washes → wash_amenities → amenities
SELECT w.id, w.name, w.city
FROM washes w
INNER JOIN wash_amenities wa ON wa.wash_id = w.id
INNER JOIN amenities a ON a.id = wa.amenity_id
WHERE a.name = 'vacuum'
ORDER BY w.id;
-- (2 rows): 1 Yuma 28 · 2 Clean Car

-- 2a. LEFT JOIN + COUNT: hər imkan neçə məntəqədə var — cafe də görünsün, 0 ilə
SELECT a.id, a.name, COUNT(wa.wash_id) AS wash_count
FROM amenities a
LEFT JOIN wash_amenities wa ON wa.amenity_id = a.id
GROUP BY a.id, a.name
ORDER BY a.id;
-- vacuum 2 · dryer 1 · card_payment 2 · waiting_room 1 · cafe 0

-- 2b. LEFT JOIN + SUM + COALESCE: hər məntəqənin gəliri (PAID və COMPLETED rezervlər)
--     Rezervi olmayan məntəqədə SUM NULL verir → COALESCE ilə 0
SELECT w.id, w.name, COALESCE(SUM(b.price), 0) AS revenue
FROM washes w
LEFT JOIN bookings b ON b.wash_id = w.id AND b.status IN ('PAID', 'COMPLETED')
GROUP BY w.id, w.name
ORDER BY revenue DESC, w.id;
-- Clean Car 30 · Yuma 28 25 · Ganja Wash 0 · Sumgayit Pro 0

-- 3. HAVING: ən azı 2 aktiv (ləğv olunmamış) rezervi olan məntəqələr
--    WHERE sətri süzür, HAVING qrupu: COUNT üzrə şərt HAVING-ə yazılır
SELECT w.id, w.name, COUNT(b.id) AS active_bookings
FROM washes w
INNER JOIN bookings b ON b.wash_id = w.id
WHERE b.status <> 'CANCELLED'
GROUP BY w.id, w.name
HAVING COUNT(b.id) >= 2
ORDER BY w.id;
-- (1 row): 1 Yuma 28 · 2

-- 4. DISTINCT: imkan və rezervləri bir sorğuda saymaq — JOIN sətirləri çoxaldır
--    Yuma 28: 2 imkan × 3 rezerv = 6 sətir. COUNT(...) 6 verərdi, COUNT(DISTINCT ...) düz sayır
SELECT w.id, w.name,
       COUNT(DISTINCT wa.amenity_id) AS amenity_count,
       COUNT(DISTINCT b.id)          AS booking_count
FROM washes w
LEFT JOIN wash_amenities wa ON wa.wash_id = w.id
LEFT JOIN bookings b ON b.wash_id = w.id
GROUP BY w.id, w.name
ORDER BY w.id;
-- 1 Yuma 28 2 3 · 2 Clean Car 3 1 · 3 Ganja Wash 1 1 · 4 Sumgayit Pro 0 0
