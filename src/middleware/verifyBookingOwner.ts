import type { Request, Response, NextFunction } from "express";
import { pool } from "../db";
import { AppError } from "./AppError";

export const verifyBookingOwner = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user?.id;

    const bookingResult = await pool.query(
      "SELECT attendee_id FROM bookings WHERE id = $1",
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    if (Number(booking.attendee_id) !== Number(userId)) {
      throw new AppError(
        403,
        "Forbidden: You are not authorized to access or modify this booking",
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};
