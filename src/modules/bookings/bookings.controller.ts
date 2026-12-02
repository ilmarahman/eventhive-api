import type { NextFunction, Request, Response } from "express";
import { bookingsService } from "./bookings.service";

const bookEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const attendeeId = Number(req.user?.id);
    const result = await bookingsService.bookEventIntoDB(
      req.body.event_id,
      req.body.tickets_booked,
      attendeeId,
    );

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error) {
    return next(error);
  }
};

const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendeeId = Number(req.user?.id);
    const result = await bookingsService.getUserBookingsFromDB(attendeeId);

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const bookingId = req.params.id as string;
    const result = await bookingsService.cancelBookingIntoDB(bookingId);

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0],
    });
  } catch (error) {
    return next(error);
  }
};

export const bookingsController = {
  bookEvent,
  getUserBookings,
  cancelBooking,
};
