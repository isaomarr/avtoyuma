// scripts/report.ts — Dərs 10 · Avtoyuma hesabatı
// Server açıq olmalıdır (npm run dev). İşlətmək: npm run report

import type { Wash } from "../src/types/wash.js";

const API_URL = "http://localhost:3001";

async function fetchWashes(): Promise<Wash[]> {
  const res = await fetch(`${API_URL}/washes`);
  const washes: Wash[] = await res.json();
  return washes;
}

// Bütün məntəqələrdə cəmi neçə boks var — eyni anda neçə maşın yuyula bilər
function totalBoxes(washes: Wash[]): number {
  let total = 0;
  for (const wash of washes) {
    total += wash.boxCount;
  }
  return total;
}

// "#2 Clean Car · Baku · 3 boks"
function formatWash(wash: Wash): string {
  return `#${wash.id} ${wash.name} · ${wash.city} · ${wash.boxCount} boks`;
}

function washesInCity(washes: Wash[], city: string): Wash[] {
  return washes.filter((wash) => wash.city.toLowerCase() === city.toLowerCase());
}

// Bir məntəqəyə düşən orta boks sayı. Boş array → 0 (NaN yox)
function averageBoxes(washes: Wash[]): number {
  if (washes.length === 0) {
    return 0;
  }
  return totalBoxes(washes) / washes.length;
}

const washes = await fetchWashes();

console.log(`Avtoyuma report · ${washes.length} washes`);
console.log(`Total boxes: ${totalBoxes(washes)}`);

for (const wash of washes) {
  console.log(formatWash(wash));
}

const baku = washesInCity(washes, "Baku");
console.log(`Baku: ${baku.length} washes, ${totalBoxes(baku)} boxes`);
console.log(`Average boxes: ${averageBoxes(washes).toFixed(2)}`);
console.log(`Gabala average boxes: ${averageBoxes(washesInCity(washes, "Gabala")).toFixed(2)}`);
