-- Avtoyuma · Dərs 15 · foreign key yoxlaması. psql-də bir-bir işlət.
-- İkisi də XƏTA verməlidir — DB öz vədini saxlayır.

-- 1. Olmayan məntəqəyə rezerv (wash_id = 99)
INSERT INTO bookings (wash_id, box, starts_at, car_plate, service, price)
VALUES (99, 1, '2027-01-10T08:00:00.000Z', '10-FK-999', 'FULL', 25);
-- ERROR:  insert or update on table "bookings" violates foreign key constraint "bookings_wash_id_fkey"
-- DETAIL:  Key (wash_id)=(99) is not present in table "washes".

-- 2. Rezervi olan məntəqəni silmək (Yuma 28)
DELETE FROM washes WHERE id = 1;
-- ERROR:  update or delete on table "washes" violates foreign key constraint "bookings_wash_id_fkey" on table "bookings"
-- DETAIL:  Key (id)=(1) is still referenced from table "bookings".

-- Rezervi olmayan məntəqəni silmək olar (Sumgayit Pro):
-- DELETE FROM washes WHERE id = 4;   → DELETE 1
-- Sonda: npm run db:reset
