import type { Request, Response } from "express";
import { DatabaseError } from "pg";
import { pool } from "../db/pool.js";

const COLUMNS = `id, wash_id AS "washId", box, starts_at AS "startsAt",
  car_plate AS "carPlate", service, price, status`;

// Postgres-in "unique violation" kodu: bookings_one_car_per_slot index-i pozuldu.
const UNIQUE_VIOLATION = "23505";

function isSlotTaken(error: unknown): boolean {
  return error instanceof DatabaseError && error.code === UNIQUE_VIOLATION;
}

// GET /washes/:id/bookings — məntəqənin rezervləri. Filtr: ?date=2026-12-12
export async function listWashBookings(req: Request, res: Response): Promise<void> {
  const washId = Number(req.params.id);
  const { date } = req.query;

  const wash = await pool.query("SELECT id FROM washes WHERE id = $1", [washId]);
  if (wash.rowCount === 0) {
    res.status(404).json({ error: "Wash not found" });
    return;
  }

  const conditions = ["wash_id = $1"];
  const params: unknown[] = [washId];

  if (date !== undefined) {
    if (typeof date !== "string" || Number.isNaN(Date.parse(date))) {
      res.status(400).json({ error: "date must be a valid date (YYYY-MM-DD)" });
      return;
    }
    params.push(date);
    conditions.push(`starts_at::date = $${params.length}::date`);
  }

  const sql = `SELECT ${COLUMNS} FROM bookings WHERE ${conditions.join(" AND ")} ORDER BY starts_at, box`;
  const result = await pool.query(sql, params);
  res.json(result.rows);
}

// POST /washes/:id/bookings — saatı rezerv edir. Tutulubsa 409.
export async function createBooking(req: Request, res: Response): Promise<void> {
  const washId = Number(req.params.id);
  const { box, startsAt, carPlate, service, price } = req.body;

  const found = await pool.query(
    `SELECT box_count AS "boxCount", status FROM washes WHERE id = $1`,
    [washId]
  );
  const wash = found.rows[0];

  if (!wash) {
    res.status(404).json({ error: "Wash not found" });
    return;
  }

  if (wash.status !== "ACTIVE") {
    res.status(400).json({ error: "Wash is not accepting bookings" });
    return;
  }

  if (box > wash.boxCount) {
    res.status(400).json({ error: `box must be between 1 and ${wash.boxCount}` });
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO bookings (wash_id, box, starts_at, car_plate, service, price)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${COLUMNS}`,
      [washId, box, startsAt, carPlate, service, price]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (isSlotTaken(error)) {
      res.status(409).json({ error: "This slot is already booked" });
      return;
    }
    throw error;
  }
}

export async function getBooking(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const result = await pool.query(`SELECT ${COLUMNS} FROM bookings WHERE id = $1`, [id]);
  const booking = result.rows[0];

  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  res.json(booking);
}

// PATCH /bookings/:id — statusu dəyişir (PAID, COMPLETED, CANCELLED...).
export async function updateBookingStatus(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const { status } = req.body;

  try {
    const result = await pool.query(
      `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING ${COLUMNS}`,
      [status, id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    // Ləğv olunmuş rezervi geri qaytarmaq istəyirlər, amma saatı artıq başqası tutub.
    if (isSlotTaken(error)) {
      res.status(409).json({ error: "This slot is already booked" });
      return;
    }
    throw error;
  }
}

export async function deleteBooking(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const result = await pool.query("DELETE FROM bookings WHERE id = $1", [id]);

  if (result.rowCount === 0) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  res.status(204).end();
}
