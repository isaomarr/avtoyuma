// bookingsRepository — baza ilə yalnız bu fayl danışır (Prisma Client).
// req, res, status kodu bilmir. Prisma-nın obyekti → toBooking() → API-nin forması
import { Prisma } from "../generated/prisma/client.js";
import type { Booking as BookingModel } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { Booking, BookingStatus, BookingWithWash } from "../types/booking.js";

// Rezervin məntəqəsi — yalnız id və ad. Bir sabit, iki endpoint: by-id və siyahı
const WITH_WASH = {
  wash: { select: { id: true, name: true } },
} satisfies Prisma.BookingInclude;

type BookingWithWashModel = Prisma.BookingGetPayload<{ include: typeof WITH_WASH }>;

// Prisma verir: price — Decimal, startsAt — Date. API istəyir: number və ISO mətn
function toBooking(row: BookingModel): Booking {
  return {
    id: row.id,
    washId: row.washId,
    box: row.box,
    startsAt: row.startsAt.toISOString(),
    carPlate: row.carPlate,
    service: row.service,
    price: row.price.toNumber(),
    status: row.status,
  };
}

function toBookingWithWash(row: BookingWithWashModel): BookingWithWash {
  return { ...toBooking(row), wash: row.wash };
}

// Saat artıq tutulub. Prisma-nın P2002 xətasını (unique — bookings_one_car_per_slot)
// service-in başa düşəcəyi dilə çeviririk.
export class SlotTakenError extends Error {
  constructor() {
    super("This slot is already booked");
  }
}

function toSlotTaken(error: unknown): unknown {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return new SlotTakenError();
  }
  return error;
}

// "2026-12-12" → həmin günün [00:00, növbəti gün 00:00) aralığı (UTC)
function dayRange(date: string): { gte: Date; lt: Date } {
  const day = new Date(date);
  const start = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()));
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { gte: start, lt: end };
}

export async function findByWash(washId: number, date?: string): Promise<BookingWithWash[]> {
  const rows = await prisma.booking.findMany({
    where: {
      washId,
      startsAt: date === undefined ? undefined : dayRange(date),
    },
    include: WITH_WASH,
    orderBy: [{ startsAt: "asc" }, { box: "asc" }],
  });
  return rows.map(toBookingWithWash);
}

export async function findByIdWithWash(id: number): Promise<BookingWithWash | null> {
  const row = await prisma.booking.findUnique({
    where: { id },
    include: WITH_WASH,
  });
  return row ? toBookingWithWash(row) : null;
}

export async function insert(booking: Omit<Booking, "id" | "status">): Promise<Booking> {
  try {
    const row = await prisma.booking.create({
      data: {
        box: booking.box,
        startsAt: new Date(booking.startsAt),
        carPlate: booking.carPlate,
        service: booking.service,
        price: booking.price,
        // connect: bu id-li məntəqə artıq var, rezervi ona bağla
        wash: { connect: { id: booking.washId } },
      },
    });
    return toBooking(row);
  } catch (error) {
    throw toSlotTaken(error);
  }
}

// update() olmayan id-də P2025 atır. updateManyAndReturn isə [] qaytarır → null → 404
export async function updateStatus(id: number, status: BookingStatus): Promise<Booking | null> {
  try {
    const rows = await prisma.booking.updateManyAndReturn({
      where: { id },
      data: { status },
    });
    const row = rows[0];
    return row ? toBooking(row) : null;
  } catch (error) {
    throw toSlotTaken(error);
  }
}

// delete() olmayan id-də P2025 atır. deleteMany { count } qaytarır
export async function remove(id: number): Promise<boolean> {
  const result = await prisma.booking.deleteMany({ where: { id } });
  return result.count === 1;
}
