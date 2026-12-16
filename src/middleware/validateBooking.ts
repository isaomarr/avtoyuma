import type { NextFunction, Request, Response } from "express";

const SERVICES = ["EXTERIOR", "FULL", "INTERIOR"];

export function validateBooking(req: Request, res: Response, next: NextFunction): void {
  const { box, startsAt, carPlate, service, price } = req.body;
  const errors: string[] = [];

  if (!Number.isInteger(box) || box < 1) {
    errors.push("box must be a positive integer");
  }

  if (typeof startsAt !== "string" || Number.isNaN(Date.parse(startsAt))) {
    errors.push("startsAt must be a valid date");
  } else if (Date.parse(startsAt) < Date.now()) {
    errors.push("startsAt must be in the future");
  }

  if (typeof carPlate !== "string" || carPlate.trim() === "") {
    errors.push("carPlate is required");
  }

  if (!SERVICES.includes(service)) {
    errors.push(`service must be one of: ${SERVICES.join(", ")}`);
  }

  if (typeof price !== "number" || price < 0) {
    errors.push("price must be a number >= 0");
  }

  if (errors.length > 0) {
    res.status(400).json({ error: "Validation failed", details: errors });
    return;
  }

  next();
}
