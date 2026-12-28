// washesController — HTTP: req oxuyur, status + JSON yazır. SQL bilmir.
import type { Request, Response } from "express";
import * as washesService from "../services/washesService.js";
import type { WashStatus } from "../types/wash.js";

const STATUSES: WashStatus[] = ["PENDING", "ACTIVE", "BLOCKED"];

function isWashStatus(value: unknown): value is WashStatus {
  return typeof value === "string" && STATUSES.includes(value as WashStatus);
}

// GET /washes — default ACTIVE. Filtrlər: ?city=Baku, ?status=PENDING
export async function listWashes(req: Request, res: Response): Promise<void> {
  const { city, status } = req.query;

  if (status !== undefined && !isWashStatus(status)) {
    res.status(400).json({ error: `status must be one of: ${STATUSES.join(", ")}` });
    return;
  }

  const washes = await washesService.listWashes({
    city: typeof city === "string" && city !== "" ? city : undefined,
    status,
  });
  res.json(washes);
}

export async function getWash(req: Request, res: Response): Promise<void> {
  const wash = await washesService.getWash(Number(req.params.id));

  if (wash === null) {
    res.status(404).json({ error: "Wash not found" });
    return;
  }

  res.json(wash);
}

export async function createWash(req: Request, res: Response): Promise<void> {
  const { name, city, address, boxCount, status } = req.body;
  const wash = await washesService.createWash({ name, city, address, boxCount, status });
  res.status(201).json(wash);
}

export async function updateWash(req: Request, res: Response): Promise<void> {
  // Yalnız göndərilən sahələr — destructuring etsək, göndərilməyənlər undefined olub köhnəni silərdi.
  // Artıq sahələr (id, isAdmin...) zərərsizdir: UPDATE yalnız 5 sütunu yazır, id-ni service qoruyur.
  const wash = await washesService.updateWash(Number(req.params.id), req.body);

  if (wash === null) {
    res.status(404).json({ error: "Wash not found" });
    return;
  }

  res.json(wash);
}

export async function deleteWash(req: Request, res: Response): Promise<void> {
  const result = await washesService.deleteWash(Number(req.params.id));

  if (result === "NOT_FOUND") {
    res.status(404).json({ error: "Wash not found" });
    return;
  }

  if (result === "HAS_BOOKINGS") {
    res.status(409).json({ error: "Wash has bookings and cannot be deleted" });
    return;
  }

  res.status(204).end();
}

// GET /washes/:id/stats — rezerv sayı, aktiv rezervlər, gəlir, imkan sayı
export async function getWashStats(req: Request, res: Response): Promise<void> {
  const stats = await washesService.getStats(Number(req.params.id));

  if (stats === null) {
    res.status(404).json({ error: "Wash not found" });
    return;
  }

  res.json(stats);
}
