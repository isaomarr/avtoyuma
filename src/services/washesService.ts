// washesService — qaydalar. req, res, SQL bilmir.
import * as washesRepository from "../repositories/washesRepository.js";
import type { WashFilters } from "../repositories/washesRepository.js";
import type { CreateWashInput, UpdateWashInput, Wash, WashStats } from "../types/wash.js";

// Siyahıda default olaraq yalnız ACTIVE məntəqələr (admin təsdiqləməyənlər görünmür)
export async function listWashes(filters: WashFilters): Promise<Wash[]> {
  return washesRepository.findAll({ ...filters, status: filters.status ?? "ACTIVE" });
}

export async function getWash(id: number): Promise<Wash | null> {
  return washesRepository.findById(id);
}

// Yeni məntəqə status göndərilməyibsə PENDING yaranır. Olmayan imkan adı → UNKNOWN_AMENITY
export async function createWash(input: CreateWashInput): Promise<Wash | "UNKNOWN_AMENITY"> {
  try {
    return await washesRepository.insert({ ...input, status: input.status ?? "PENDING" });
  } catch (error) {
    if (error instanceof washesRepository.UnknownAmenityError) {
      return "UNKNOWN_AMENITY";
    }
    throw error;
  }
}

// PATCH: köhnə + göndərilən sahələr. id dəyişmir
export async function updateWash(id: number, changes: UpdateWashInput): Promise<Wash | null> {
  const old = await washesRepository.findById(id);
  if (old === null) {
    return null;
  }
  return washesRepository.update({ ...old, ...changes, id });
}

// Rezervi olan məntəqə silinmir — DB-nin FK-sı buna icazə vermir
export async function deleteWash(id: number): Promise<"DELETED" | "NOT_FOUND" | "HAS_BOOKINGS"> {
  try {
    const deleted = await washesRepository.remove(id);
    return deleted ? "DELETED" : "NOT_FOUND";
  } catch (error) {
    if (error instanceof washesRepository.WashHasBookingsError) {
      return "HAS_BOOKINGS";
    }
    throw error;
  }
}

// null → məntəqə yoxdur
export async function getStats(id: number): Promise<WashStats | null> {
  return washesRepository.findStats(id);
}
