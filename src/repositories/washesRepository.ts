// washesRepository — baza ilə yalnız bu fayl danışır. req, res, status kodu bilmir.
// CRUD — Prisma Client. Statistika hələ pg ilədir (aggregate SQL).
import { Prisma } from "../generated/prisma/client.js";
import { pool } from "../db/pool.js";
import { prisma } from "../lib/prisma.js";
import type { CreateWashInput, Wash, WashStats, WashStatus } from "../types/wash.js";

// Məntəqə + imkanları (M:N). İki addım: Wash → WashAmenity → Amenity.
// Relation-da həmişə select: yalnız lazım olan sahə — name. Bir sabit, hər oxumada
const WITH_RELATIONS = {
  amenities: {
    select: { amenity: { select: { name: true } } },
    orderBy: { amenity: { name: "asc" } },
  },
} satisfies Prisma.WashInclude;

type WashWithRelations = Prisma.WashGetPayload<{ include: typeof WITH_RELATIONS }>;

// Prisma-nın obyekti → API-nin forması.
// amenities: [{ amenity: { name } }] → ["vacuum"]. createdAt cavabda yoxdur — heç kim istəməyib
function toWash(row: WashWithRelations): Wash {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    address: row.address,
    boxCount: row.boxCount,
    status: row.status,
    amenities: row.amenities.map((item) => item.amenity.name),
  };
}

export class WashHasBookingsError extends Error {
  constructor() {
    super("Wash has bookings");
  }
}

// POST-da olmayan imkan adı göndərilib — connect tapa bilmədi
export class UnknownAmenityError extends Error {
  constructor() {
    super("Unknown amenity");
  }
}

export interface WashFilters {
  city?: string;
  status?: WashStatus;
  amenity?: string;
}

// Göndərilməyən filtr undefined-dır — Prisma o şərti yazmır. if, conditions[], $1 lazım deyil
export async function findAll(filters: WashFilters): Promise<Wash[]> {
  const rows = await prisma.wash.findMany({
    where: {
      city: filters.city === undefined ? undefined : { equals: filters.city, mode: "insensitive" },
      status: filters.status,
      // some: ən azı bir imkanı bu addadır. Filtr yoxdursa BÜTÜN şərt undefined —
      // some: { amenity: { name: undefined } } yazsaq, imkansız məntəqələr itərdi
      amenities:
        filters.amenity === undefined
          ? undefined
          : { some: { amenity: { name: filters.amenity } } },
    },
    include: WITH_RELATIONS,
    orderBy: { id: "asc" },
  });
  return rows.map(toWash);
}

export async function findById(id: number): Promise<Wash | null> {
  const row = await prisma.wash.findUnique({ where: { id }, include: WITH_RELATIONS });
  return row ? toWash(row) : null;
}

// Bir request — iki cədvəl: washes + wash_amenities. Hamısı bir transaction-dadır:
// imkanlardan biri tapılmasa, məntəqə də yazılmır
export async function insert(
  wash: Omit<CreateWashInput, "status"> & { status: WashStatus }
): Promise<Wash> {
  try {
    const row = await prisma.wash.create({
      data: {
        name: wash.name,
        city: wash.city,
        address: wash.address,
        boxCount: wash.boxCount,
        status: wash.status,
        amenities: {
          // create — cüt yenidir; connect — imkan artıq var, adına görə tap və bağla
          create: (wash.amenities ?? []).map((name) => ({
            amenity: { connect: { name } },
          })),
        },
      },
      include: WITH_RELATIONS,
    });
    return toWash(row);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new UnknownAmenityError();
    }
    throw error;
  }
}

// Service əvvəl findById ilə yoxlayır — olmayan id bura gəlmir. amenities-ə toxunmur
export async function update(wash: Omit<Wash, "amenities">): Promise<Wash> {
  const row = await prisma.wash.update({
    where: { id: wash.id },
    data: {
      name: wash.name,
      city: wash.city,
      address: wash.address,
      boxCount: wash.boxCount,
      status: wash.status,
    },
    include: WITH_RELATIONS,
  });
  return toWash(row);
}

// P2003 — foreign key: məntəqənin rezervləri var, baza silməyə qoymur.
// wash_amenities cütləri isə məntəqə ilə birlikdə silinir (onDelete: Cascade)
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
