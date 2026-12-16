import type { NextFunction, Request, Response } from "express";

const STATUSES = ["PENDING", "PAID", "COMPLETED", "CANCELLED"];

// PATCH /bookings/:id — yalnız status dəyişir (ödənildi, yuyuldu, ləğv).
export function validateBookingPatch(req: Request, res: Response, next: NextFunction): void {
  const { status } = req.body;

  if (!STATUSES.includes(status)) {
    res.status(400).json({
      error: "Validation failed",
      details: [`status must be one of: ${STATUSES.join(", ")}`],
    });
    return;
  }

  next();
}
