import type { NextFunction, Request, Response } from "express";

const STATUSES = ["PENDING", "ACTIVE", "BLOCKED"];

export function validateWashPatch(req: Request, res: Response, next: NextFunction): void {
  const { name, city, address, boxCount, status, amenities } = req.body;
  const errors: string[] = [];

  if (Object.keys(req.body).length === 0) {
    errors.push("body must contain at least one field");
  }

  if (name !== undefined && (typeof name !== "string" || name.trim() === "")) {
    errors.push("name must be a non-empty string");
  }

  if (city !== undefined && (typeof city !== "string" || city.trim() === "")) {
    errors.push("city must be a non-empty string");
  }

  if (address !== undefined && (typeof address !== "string" || address.trim() === "")) {
    errors.push("address must be a non-empty string");
  }

  if (boxCount !== undefined && (!Number.isInteger(boxCount) || boxCount < 1)) {
    errors.push("boxCount must be a positive integer");
  }

  if (status !== undefined && !STATUSES.includes(status)) {
    errors.push(`status must be one of: ${STATUSES.join(", ")}`);
  }

  if (amenities !== undefined) {
    errors.push("amenities cannot be changed with PATCH");
  }

  if (errors.length > 0) {
    res.status(400).json({ error: "Validation failed", details: errors });
    return;
  }

  next();
}
