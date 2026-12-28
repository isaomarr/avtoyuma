// washesRepository — yalnız SQL. req, res, status kodu bilmir.
// snake_case yalnız bu faylın içindədir: SQL → WashRow → toWash() → Wash
import { DatabaseError } from "pg";
import { pool } from "../db/pool.js";
import type { Wash, WashStatus } from "../types/wash.js";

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
