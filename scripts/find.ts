// scripts/find.ts — Dərs 12 · Repository<T> iki tiplə
// İşlətmək: npx tsx scripts/find.ts 2

import { listWashes } from "./washesApi.js";
import { Repository } from "./repository.js";

// İkinci tip — xidmətlər (hələ API-də yoxdur, sadə array)
type ServiceType = "EXTERIOR" | "FULL" | "INTERIOR";

interface WashService {
  readonly id: number;
  type: ServiceType;
  name: string;
  price: number;
  durationMin: number;
}

const services: WashService[] = [
  { id: 1, type: "EXTERIOR", name: "Xarici yuma", price: 15, durationMin: 20 },
  { id: 2, type: "FULL", name: "Tam yuma", price: 25, durationMin: 45 },
  { id: 3, type: "INTERIOR", name: "Salon təmizliyi", price: 20, durationMin: 40 },
];

const id = Number(process.argv[2]);

if (!Number.isInteger(id) || id < 1) {
  console.log("İstifadə: npx tsx scripts/find.ts <id>");
  process.exit(1);
}

const washRepo = new Repository(await listWashes()); // T = Wash
const serviceRepo = new Repository(services);        // T = WashService

const wash = washRepo.findById(id);
if (wash === null) {
  console.log(`Wash #${id}: not found`);
} else {
  console.log(`Wash #${wash.id}: ${wash.name} · ${wash.city} · ${wash.boxCount} boks`);
}

const service = serviceRepo.findById(id);
if (service === null) {
  console.log(`Service #${id}: not found`);
} else {
  console.log(`Service #${service.id}: ${service.name} · ${service.price} AZN · ${service.durationMin} dəq`);
}
