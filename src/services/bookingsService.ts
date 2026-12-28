// bookingsService — rezerv qaydaları. req, res, SQL bilmir.
import * as bookingsRepository from "../repositories/bookingsRepository.js";
import * as washesRepository from "../repositories/washesRepository.js";
import { SlotTakenError } from "../repositories/bookingsRepository.js";
import type {
  Booking,
  BookingStatus,
  BookingWithWash,
  CreateBookingInput,
} from "../types/booking.js";

// Nəticə: ya rezerv, ya da niyə olmadı. Status kodunu controller seçir.
export type BookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; reason: "WASH_NOT_FOUND" | "WASH_NOT_ACTIVE" | "BOX_OUT_OF_RANGE" | "SLOT_TAKEN" | "BOOKING_NOT_FOUND"; boxCount?: number };

// null → məntəqə yoxdur
export async function listWashBookings(
  washId: number,
  date?: string
): Promise<BookingWithWash[] | null> {
  const wash = await washesRepository.findById(washId);
  if (wash === null) {
    return null;
  }
  return bookingsRepository.findByWash(washId, date);
}

export async function createBooking(washId: number, input: CreateBookingInput): Promise<BookingResult> {
  const wash = await washesRepository.findById(washId);

  if (wash === null) {
    return { ok: false, reason: "WASH_NOT_FOUND" };
  }

  if (wash.status !== "ACTIVE") {
    return { ok: false, reason: "WASH_NOT_ACTIVE" };
  }

  if (input.box > wash.boxCount) {
    return { ok: false, reason: "BOX_OUT_OF_RANGE", boxCount: wash.boxCount };
  }

  try {
    const booking = await bookingsRepository.insert({ ...input, washId });
    return { ok: true, booking };
  } catch (error) {
    if (error instanceof SlotTakenError) {
      return { ok: false, reason: "SLOT_TAKEN" };
    }
    throw error;
  }
}

export async function getBooking(id: number): Promise<BookingWithWash | null> {
  return bookingsRepository.findByIdWithWash(id);
}

export async function updateBookingStatus(id: number, status: BookingStatus): Promise<BookingResult> {
  try {
    const booking = await bookingsRepository.updateStatus(id, status);
    if (booking === null) {
      return { ok: false, reason: "BOOKING_NOT_FOUND" };
    }
    return { ok: true, booking };
  } catch (error) {
    // Ləğv olunmuş rezervi geri qaytarmaq istəyirlər, amma saatı artıq başqası tutub
    if (error instanceof SlotTakenError) {
      return { ok: false, reason: "SLOT_TAKEN" };
    }
    throw error;
  }
}

export async function deleteBooking(id: number): Promise<boolean> {
  return bookingsRepository.remove(id);
}
