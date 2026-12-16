// washesRepository — yalnız SQL. req, res, status kodu bilmir.
import { DatabaseError } from "pg";
import { pool } from "../db/pool.js";
import type { Wash, WashStatus } from "../types/wash.js";

const COLUMNS = `id, name, city, address, box_count AS "boxCount", status`;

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
  const result = await pool.query<Wash>(`SELECT ${COLUMNS} FROM washes ${where} ORDER BY id`, params);
  return result.rows;
}

export async function findById(id: number): Promise<Wash | null> {
  const result = await pool.query<Wash>(`SELECT ${COLUMNS} FROM washes WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function insert(wash: Omit<Wash, "id">): Promise<Wash> {
  const result = await pool.query<Wash>(
    `INSERT INTO washes (name, city, address, box_count, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COLUMNS}`,
    [wash.name, wash.city, wash.address, wash.boxCount, wash.status]
  );
  return result.rows[0];
}

export async function update(wash: Wash): Promise<Wash> {
  const result = await pool.query<Wash>(
    `UPDATE washes
     SET name = $1, city = $2, address = $3, box_count = $4, status = $5
     WHERE id = $6
     RETURNING ${COLUMNS}`,
    [wash.name, wash.city, wash.address, wash.boxCount, wash.status, wash.id]
  );
  return result.rows[0];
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
