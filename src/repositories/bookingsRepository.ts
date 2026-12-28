// bookingsRepository — yalnız SQL. req, res, status kodu bilmir.
// snake_case yalnız bu faylın içindədir: SQL → BookingRow → toBooking() → Booking
import { DatabaseError } from "pg";
import { pool } from "../db/pool.js";
import type {
  Booking,
  BookingStatus,
  BookingWithWash,
  ServiceType,
} from "../types/booking.js";

// DB-nin sətri — adlar SQL-dəki kimi, tiplər pg-nin verdiyi kimi
interface BookingRow {
  id: number;
  wash_id: number;
  box: number;
  starts_at: Date; // timestamptz → Date
  car_plate: string;
  service: ServiceType;
  price: number; // numeric → number (pool.ts-dəki setTypeParser)
  status: BookingStatus;
}

// JOIN-li sətir: rezerv + məntəqənin adı
interface BookingWithWashRow extends BookingRow {
  wash_name: string;
}

function toBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    washId: row.wash_id,
    box: row.box,
    startsAt: row.starts_at.toISOString(),
    carPlate: row.car_plate,
    service: row.service,
    price: row.price,
    status: row.status,
  };
}

function toBookingWithWash(row: BookingWithWashRow): BookingWithWash {
  return {
    ...toBooking(row),
    wash: { id: row.wash_id, name: row.wash_name },
  };
}

const COLUMNS = `id, wash_id, box, starts_at, car_plate, service, price, status`;

// Bir SQL sabiti — iki endpoint: GET /bookings/:id və GET /washes/:id/bookings
const SELECT_WITH_WASH = `
  SELECT b.id, b.wash_id, b.box, b.starts_at, b.car_plate, b.service, b.price, b.status,
         w.name AS wash_name
  FROM bookings b
  INNER JOIN washes w ON w.id = b.wash_id`;

// Postgres-in "unique violation" kodu: bookings_one_car_per_slot index-i pozuldu.
const UNIQUE_VIOLATION = "23505";

// Saat artıq tutulub. SQL xətasını service-in başa düşəcəyi dilə çeviririk.
export class SlotTakenError extends Error {
  constructor() {
    super("This slot is already booked");
  }
}

function toSlotTaken(error: unknown): unknown {
  if (error instanceof DatabaseError && error.code === UNIQUE_VIOLATION) {
    return new SlotTakenError();
  }
  return error;
}

export async function findByWash(washId: number, date?: string): Promise<BookingWithWash[]> {
  const conditions = ["b.wash_id = $1"];
  const params: unknown[] = [washId];

  if (date) {
    params.push(date);
    conditions.push(`b.starts_at::date = $${params.length}::date`);
  }

  const result = await pool.query<BookingWithWashRow>(
    `${SELECT_WITH_WASH} WHERE ${conditions.join(" AND ")} ORDER BY b.starts_at, b.box`,
    params
  );
  return result.rows.map(toBookingWithWash);
}

export async function findByIdWithWash(id: number): Promise<BookingWithWash | null> {
  const result = await pool.query<BookingWithWashRow>(`${SELECT_WITH_WASH} WHERE b.id = $1`, [id]);
  const row = result.rows[0];
  return row ? toBookingWithWash(row) : null;
}

export async function insert(booking: Omit<Booking, "id" | "status">): Promise<Booking> {
  try {
    const result = await pool.query<BookingRow>(
      `INSERT INTO bookings (wash_id, box, starts_at, car_plate, service, price)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${COLUMNS}`,
      [booking.washId, booking.box, booking.startsAt, booking.carPlate, booking.service, booking.price]
    );
    return toBooking(result.rows[0]);
  } catch (error) {
    throw toSlotTaken(error);
  }
}

export async function updateStatus(id: number, status: BookingStatus): Promise<Booking | null> {
  try {
    const result = await pool.query<BookingRow>(
      `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING ${COLUMNS}`,
      [status, id]
    );
    const row = result.rows[0];
    return row ? toBooking(row) : null;
  } catch (error) {
    throw toSlotTaken(error);
  }
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM bookings WHERE id = $1", [id]);
  return result.rowCount === 1;
}
