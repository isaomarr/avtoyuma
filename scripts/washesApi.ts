// scripts/washesApi.ts — Dərs 12 · bütün request-lər request<T>-dən keçir

import type { CreateWashInput, UpdateWashInput, Wash } from "../src/types/wash.js";

const API_URL = "http://localhost:3001";

async function request<T>(method: string, path: string, body?: object): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`${method} ${path} → ${res.status}: ${await res.text()}`);
  }

  const data: T = await res.json();
  return data;
}

export async function listWashes(): Promise<Wash[]> {
  return request<Wash[]>("GET", "/washes");
}

export async function getWash(id: number): Promise<Wash> {
  return request<Wash>("GET", `/washes/${id}`);
}

export async function createWash(input: CreateWashInput): Promise<Wash> {
  return request<Wash>("POST", "/washes", input);
}

export async function updateWash(id: number, changes: UpdateWashInput): Promise<Wash> {
  return request<Wash>("PATCH", `/washes/${id}`, changes);
}

// Yeni məntəqə həmişə PENDING yaranır — admin təsdiqləyənə qədər siyahıda görünmür
export async function createPendingWash(input: Omit<CreateWashInput, "status">): Promise<Wash> {
  return createWash({ ...input, status: "PENDING" });
}
