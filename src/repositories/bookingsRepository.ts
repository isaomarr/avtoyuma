// bookingsRepository — yalnız SQL. req, res, status kodu bilmir.
import { DatabaseError } from "pg";
import { pool } from "../db/pool.js";
import type { Booking, BookingStatus } from "../types/booking.js";

const COLUMNS = `id, wash_id AS "washId", box, starts_at AS "startsAt",
  car_plate AS "carPlate", service, price, status`;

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

export async function findByWash(washId: number, date?: string): Promise<Booking[]> {
  const conditions = ["wash_id = $1"];
  const params: unknown[] = [washId];

  if (date) {
    params.push(date);
    conditions.push(`starts_at::date = $${params.length}::date`);
  }

  const result = await pool.query<Booking>(
    `SELECT ${COLUMNS} FROM bookings WHERE ${conditions.join(" AND ")} ORDER BY starts_at, box`,
    params
  );
  return result.rows;
}

export async function findById(id: number): Promise<Booking | null> {
  const result = await pool.query<Booking>(`SELECT ${COLUMNS} FROM bookings WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function insert(booking: Omit<Booking, "id" | "status">): Promise<Booking> {
  try {
    const result = await pool.query<Booking>(
      `INSERT INTO bookings (wash_id, box, starts_at, car_plate, service, price)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${COLUMNS}`,
      [booking.washId, booking.box, booking.startsAt, booking.carPlate, booking.service, booking.price]
    );
    return result.rows[0];
  } catch (error) {
    throw toSlotTaken(error);
  }
}

export async function updateStatus(id: number, status: BookingStatus): Promise<Booking | null> {
  try {
    const result = await pool.query<Booking>(
      `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING ${COLUMNS}`,
      [status, id]
    );
    return result.rows[0] ?? null;
  } catch (error) {
    throw toSlotTaken(error);
  }
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM bookings WHERE id = $1", [id]);
  return result.rowCount === 1;
}
