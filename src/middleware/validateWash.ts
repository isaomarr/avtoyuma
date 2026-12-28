import type { NextFunction, Request, Response } from "express";

const STATUSES = ["PENDING", "ACTIVE", "BLOCKED"];

export function validateWash(req: Request, res: Response, next: NextFunction): void {
  const { name, city, address, boxCount, status, amenities } = req.body;
  const errors: string[] = [];

  if (typeof name !== "string" || name.trim() === "") {
    errors.push("name is required");
  }

  if (typeof city !== "string" || city.trim() === "") {
    errors.push("city is required");
  }

  if (typeof address !== "string" || address.trim() === "") {
    errors.push("address is required");
  }

  if (!Number.isInteger(boxCount) || boxCount < 1) {
    errors.push("boxCount must be a positive integer");
  }

  if (status !== undefined && !STATUSES.includes(status)) {
    errors.push(`status must be one of: ${STATUSES.join(", ")}`);
  }

  // amenities — optional: imkanların adları, boş olmayan mətnlər, təkrarsız
  if (amenities !== undefined) {
    if (!Array.isArray(amenities) || amenities.some((a) => typeof a !== "string" || a.trim() === "")) {
      errors.push("amenities must be an array of non-empty strings");
    } else if (new Set(amenities).size !== amenities.length) {
      errors.push("amenities must not repeat");
    }
  }

  if (errors.length > 0) {
    res.status(400).json({ error: "Validation failed", details: errors });
    return;
  }

  next();
}
