import express from "express";
import { validateId } from "../middleware/validateId.js";
import { validateBookingPatch } from "../middleware/validateBookingPatch.js";
import {
  getBooking,
  updateBookingStatus,
  deleteBooking,
} from "../controllers/bookingsController.js";

export const bookingsRouter = express.Router();

bookingsRouter.get("/:id", validateId, getBooking);
bookingsRouter.patch("/:id", validateId, validateBookingPatch, updateBookingStatus);
bookingsRouter.delete("/:id", validateId, deleteBooking);
