import type { NextFunction, Request, Response } from "express";

// SAXTA auth: x-user-id header-indən req.user yazır. Header-i hər kəs yaza bilər!
// Dərs 22-də JWT ilə əvəz olunacaq — req.user-i oxuyan kod dəyişməyəcək.
export function fakeUser(req: Request, res: Response, next: NextFunction): void {
  const header = req.header("x-user-id");
  const id = Number(header);

  // Header yoxdursa və ya rəqəm deyilsə (abc) — req.user yazılmır
  if (header !== undefined && Number.isInteger(id) && id > 0) {
    req.user = { id };
  }

  next();
}
