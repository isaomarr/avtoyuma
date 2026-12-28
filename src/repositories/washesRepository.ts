// washesRepository — baza ilə yalnız bu fayl danışır. req, res, status kodu bilmir.
// CRUD — Prisma Client. Statistika hələ pg ilədir (aggregate SQL).
import { Prisma } from "../generated/prisma/client.js";
import type { Wash as WashModel } from "../generated/prisma/client.js";
import { pool } from "../db/pool.js";
import { prisma } from "../lib/prisma.js";
import type { Wash, WashStats, WashStatus } from "../types/wash.js";

// Prisma-nın obyekti → API-nin forması. createdAt cavabda yoxdur — heç kim istəməyib
function toWash(row: WashModel): Wash {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    address: row.address,
    boxCount: row.boxCount,
    status: row.status,
  };
}

export class WashHasBookingsError extends Error {
  constructor() {
    super("Wash has bookings");
  }
}

export interface WashFilters {
  city?: string;
  status?: WashStatus;
}

// Göndərilməyən filtr undefined-dır — Prisma o şərti yazmır. if, conditions[], $1 lazım deyil
export async function findAll(filters: WashFilters): Promise<Wash[]> {
  const rows = await prisma.wash.findMany({
    where: {
      city: filters.city === undefined ? undefined : { equals: filters.city, mode: "insensitive" },
      status: filters.status,
    },
    orderBy: { id: "asc" },
  });
  return rows.map(toWash);
}

export async function findById(id: number): Promise<Wash | null> {
  const row = await prisma.wash.findUnique({ where: { id } });
  return row ? toWash(row) : null;
}

export async function insert(wash: Omit<Wash, "id">): Promise<Wash> {
  const row = await prisma.wash.create({
    data: {
      name: wash.name,
      city: wash.city,
      address: wash.address,
      boxCount: wash.boxCount,
      status: wash.status,
    },
  });
  return toWash(row);
}

// Service əvvəl findById ilə yoxlayır — olmayan id bura gəlmir
export async function update(wash: Wash): Promise<Wash> {
  const row = await prisma.wash.update({
    where: { id: wash.id },
    data: {
      name: wash.name,
      city: wash.city,
      address: wash.address,
      boxCount: wash.boxCount,
      status: wash.status,
    },
  });
  return toWash(row);
}

// P2003 — foreign key: məntəqənin rezervləri var, baza silməyə qoymur
export async function remove(id: number): Promise<boolean> {
  try {
    const result = await prisma.wash.deleteMany({ where: { id } });
    return result.count === 1;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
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
