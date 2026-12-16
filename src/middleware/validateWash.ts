import type { NextFunction, Request, Response } from "express";

const STATUSES = ["PENDING", "ACTIVE", "BLOCKED"];

export function validateWash(req: Request, res: Response, next: NextFunction): void {
  const { name, city, address, boxCount, status } = req.body;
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

  if (errors.length > 0) {
    res.status(400).json({ error: "Validation failed", details: errors });
    return;
  }

  next();
}
