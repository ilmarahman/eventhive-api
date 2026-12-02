import { Router } from "express";
import auth from "../../middleware/auth";
import { authorizeRoles } from "../../middleware/authorizeRoles";
import { verifyBookingOwner } from "../../middleware/verifyBookingOwner";
import { validateBody, validateParams } from "../../middleware/validate";
import { bookingSchema, idParamSchema } from "../../validation/schemas";
import { bookingsController } from "./bookings.controller";

const router = Router();

router.post(
  "/",
  auth,
  authorizeRoles("attendee", "organizer"),
  validateBody(bookingSchema),
  bookingsController.bookEvent,
);

router.get("/", auth, bookingsController.getUserBookings);

router.patch(
  "/:id/cancel",
  auth,
  validateParams(idParamSchema),
  verifyBookingOwner,
  bookingsController.cancelBooking,
);

export const bookingsRoute = router;
