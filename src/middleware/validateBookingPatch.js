const STATUSES = ["PENDING", "PAID", "COMPLETED", "CANCELLED"];

// PATCH /bookings/:id — yalnız status dəyişir (ödənildi, yuyuldu, ləğv).
export function validateBookingPatch(req, res, next) {
  const { status } = req.body;

  if (!STATUSES.includes(status)) {
    return res.status(400).json({
      error: "Validation failed",
      details: [`status must be one of: ${STATUSES.join(", ")}`],
    });
  }

  next();
}
