// washesRepository — yalnız SQL. req, res, status kodu bilmir.
// snake_case yalnız bu faylın içindədir: SQL → WashRow → toWash() → Wash
import { DatabaseError } from "pg";
import { pool } from "../db/pool.js";
import type { Wash, WashStats, WashStatus } from "../types/wash.js";

// DB-nin sətri — adlar SQL-dəki kimi, tiplər pg-nin verdiyi kimi
interface WashRow {
  id: number;
  name: string;
  city: string;
  address: string;
  box_count: number;
  status: WashStatus;
}

function toWash(row: WashRow): Wash {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    address: row.address,
    boxCount: row.box_count,
    status: row.status,
  };
}

const COLUMNS = `id, name, city, address, box_count, status`;

// Postgres-in "foreign key violation" kodu: məntəqənin rezervləri var (bookings.wash_id)
const FOREIGN_KEY_VIOLATION = "23503";

export class WashHasBookingsError extends Error {
  constructor() {
    super("Wash has bookings");
  }
}

export interface WashFilters {
  city?: string;
  status?: WashStatus;
}

export async function findAll(filters: WashFilters): Promise<Wash[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.city) {
    params.push(filters.city);
    conditions.push(`lower(city) = lower($${params.length})`);
  }

  if (filters.status) {
    params.push(filters.status);
    conditions.push(`status = $${params.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query<WashRow>(`SELECT ${COLUMNS} FROM washes ${where} ORDER BY id`, params);
  return result.rows.map(toWash);
}

export async function findById(id: number): Promise<Wash | null> {
  const result = await pool.query<WashRow>(`SELECT ${COLUMNS} FROM washes WHERE id = $1`, [id]);
  const row = result.rows[0];
  return row ? toWash(row) : null;
}

export async function insert(wash: Omit<Wash, "id">): Promise<Wash> {
  const result = await pool.query<WashRow>(
    `INSERT INTO washes (name, city, address, box_count, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COLUMNS}`,
    [wash.name, wash.city, wash.address, wash.boxCount, wash.status]
  );
  return toWash(result.rows[0]);
}

export async function update(wash: Wash): Promise<Wash> {
  const result = await pool.query<WashRow>(
    `UPDATE washes
     SET name = $1, city = $2, address = $3, box_count = $4, status = $5
     WHERE id = $6
     RETURNING ${COLUMNS}`,
    [wash.name, wash.city, wash.address, wash.boxCount, wash.status, wash.id]
  );
  return toWash(result.rows[0]);
}

export async function remove(id: number): Promise<boolean> {
  try {
    const result = await pool.query("DELETE FROM washes WHERE id = $1", [id]);
    return result.rowCount === 1;
  } catch (error) {
    if (error instanceof DatabaseError && error.code === FOREIGN_KEY_VIOLATION) {
      throw new WashHasBookingsError();
    }
    throw error;
  }
}

// Statistika sətri. COUNT → bigint → pg onu string verir ("3"). SUM(numeric) → number.
interface WashStatsRow {
  id: number;
  name: string;
  booking_count: string;
  active_booking_count: string;
  revenue: number;
  amenity_count: string;
}

function toWashStats(row: WashStatsRow): WashStats {
  return {
    wash: { id: row.id, name: row.name },
    bookingCount: Number(row.booking_count),
    activeBookingCount: Number(row.active_booking_count),
    revenue: row.revenue,
    amenityCount: Number(row.amenity_count),
  };
}

// İmkanları ayrıca alt-sorğu ilə sayırıq: JOIN etsək, rezerv sətirləri çoxalar və SUM səhv olar
export async function findStats(id: number): Promise<WashStats | null> {
  const result = await pool.query<WashStatsRow>(
    `SELECT w.id, w.name,
            COUNT(b.id) AS booking_count,
            COUNT(b.id) FILTER (WHERE b.status <> 'CANCELLED') AS active_booking_count,
            COALESCE(SUM(b.price) FILTER (WHERE b.status IN ('PAID', 'COMPLETED')), 0) AS revenue,
            (SELECT COUNT(*) FROM wash_amenities wa WHERE wa.wash_id = w.id) AS amenity_count
     FROM washes w
     LEFT JOIN bookings b ON b.wash_id = w.id
     WHERE w.id = $1
     GROUP BY w.id, w.name`,
    [id]
  );
  const row = result.rows[0];
  return row ? toWashStats(row) : null;
}
