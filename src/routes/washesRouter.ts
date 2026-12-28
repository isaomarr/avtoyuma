import express from "express";
import { validateId } from "../middleware/validateId.js";
import { validateWash } from "../middleware/validateWash.js";
import { validateWashPatch } from "../middleware/validateWashPatch.js";
import { validateBooking } from "../middleware/validateBooking.js";
import {
  listWashes,
  getWash,
  createWash,
  updateWash,
  deleteWash,
  getWashStats,
} from "../controllers/washesController.js";
import { listWashBookings, createBooking } from "../controllers/bookingsController.js";

export const washesRouter = express.Router();

washesRouter.get("/", listWashes);
washesRouter.get("/:id", validateId, getWash);
washesRouter.post("/", validateWash, createWash);
washesRouter.patch("/:id", validateId, validateWashPatch, updateWash);
washesRouter.delete("/:id", validateId, deleteWash);
washesRouter.get("/:id/stats", validateId, getWashStats);

// İç-içə resurs: məntəqənin rezervləri
washesRouter.get("/:id/bookings", validateId, listWashBookings);
washesRouter.post("/:id/bookings", validateId, validateBooking, createBooking);
