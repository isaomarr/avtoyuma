import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

// Prisma 7-də client bazaya özü qoşulmur: driver adapter (PrismaPg) pg-nin üstündən qoşulur.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// Bütün app üçün bir client — pool.ts-dəki bir Pool kimi.
export const prisma = new PrismaClient({ adapter });
