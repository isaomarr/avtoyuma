import type { Request, Response } from "express";

// GET /me — request-i kim göndərir
export function getMe(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: "x-user-id header is required" });
    return;
  }

  res.json(req.user);
}
