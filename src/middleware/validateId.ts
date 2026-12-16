import type { NextFunction, Request, Response } from "express";

// /:id rəqəm deyilsə (məs. /washes/abc), controller-ə çatmadan 400 qaytarır.
export function validateId(req: Request, res: Response, next: NextFunction): void {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "id must be a positive integer" });
    return;
  }

  next();
}
