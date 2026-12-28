// scripts/prisma-check.ts — Dərs 18 · Prisma Client-in ilk sınağı
// Repository-lər hələ pg ilədir (Dərs 19). İşlətmək: npx tsx --env-file=.env scripts/prisma-check.ts
import { prisma } from "../src/lib/prisma.js";

const washes = await prisma.wash.findMany({
  where: { status: "ACTIVE" },
  select: { id: true, name: true, city: true, createdAt: true },
  orderBy: { id: "asc" },
});

console.log(`ACTIVE: ${washes.length}`);
for (const wash of washes) {
  console.log(`#${wash.id} ${wash.name} · ${wash.city} · ${wash.createdAt.toISOString()}`);
}

const pending = await prisma.booking.findMany({
  where: { status: "PENDING" },
  select: { id: true, carPlate: true, startsAt: true, price: true },
  orderBy: { startsAt: "asc" },
});

console.log("");
console.log(`PENDING bookings: ${pending.length}`);
for (const booking of pending) {
  console.log(`#${booking.id} ${booking.carPlate} · ${booking.startsAt.toISOString()} · ${booking.price.toString()} AZN`);
}

await prisma.$disconnect();
