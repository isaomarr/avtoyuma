// bookingsController — HTTP: req oxuyur, status + JSON yazır. SQL bilmir.
import type { Request, Response } from "express";
import * as bookingsService from "../services/bookingsService.js";
import type { BookingResult } from "../services/bookingsService.js";

// Service-in "niyə olmadı" cavabını HTTP-yə çeviririk
function sendFailure(res: Response, result: Extract<BookingResult, { ok: false }>): void {
  switch (result.reason) {
    case "WASH_NOT_FOUND":
      res.status(404).json({ error: "Wash not found" });
      return;
    case "BOOKING_NOT_FOUND":
      res.status(404).json({ error: "Booking not found" });
      return;
    case "WASH_NOT_ACTIVE":
      res.status(400).json({ error: "Wash is not accepting bookings" });
      return;
    case "BOX_OUT_OF_RANGE":
      res.status(400).json({ error: `box must be between 1 and ${result.boxCount}` });
      return;
    case "SLOT_TAKEN":
      res.status(409).json({ error: "This slot is already booked" });
      return;
  }
}

// GET /washes/:id/bookings — məntəqənin rezervləri. Filtr: ?date=2026-12-12
export async function listWashBookings(req: Request, res: Response): Promise<void> {
  const { date } = req.query;

  if (date !== undefined && (typeof date !== "string" || Number.isNaN(Date.parse(date)))) {
    res.status(400).json({ error: "date must be a valid date (YYYY-MM-DD)" });
    return;
  }

  const bookings = await bookingsService.listWashBookings(Number(req.params.id), date);

  if (bookings === null) {
    res.status(404).json({ error: "Wash not found" });
    return;
  }

  res.json(bookings);
}

// POST /washes/:id/bookings — saatı rezerv edir. Tutulubsa 409.
export async function createBooking(req: Request, res: Response): Promise<void> {
  const { box, startsAt, carPlate, service, price } = req.body;
  const result = await bookingsService.createBooking(Number(req.params.id), {
    box,
    startsAt,
    carPlate,
    service,
    price,
  });

  if (!result.ok) {
    sendFailure(res, result);
    return;
  }

  res.status(201).json(result.booking);
}

export async function getBooking(req: Request, res: Response): Promise<void> {
  const booking = await bookingsService.getBooking(Number(req.params.id));

  if (booking === null) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  res.json(booking);
}

// PATCH /bookings/:id — statusu dəyişir (PAID, COMPLETED, CANCELLED...).
export async function updateBookingStatus(req: Request, res: Response): Promise<void> {
  const result = await bookingsService.updateBookingStatus(Number(req.params.id), req.body.status);

  if (!result.ok) {
    sendFailure(res, result);
    return;
  }

  res.json(result.booking);
}

export async function deleteBooking(req: Request, res: Response): Promise<void> {
  const deleted = await bookingsService.deleteBooking(Number(req.params.id));

  if (!deleted) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  res.status(204).end();
}
