import type { NextFunction, Request, Response } from "express";
import { pool } from "../db";
import { AppError } from "./AppError";

export const verifyEventOwner = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const eventId = req.params.id;
    const userId = req.user?.id;

    const eventResult = await pool.query(
      "SELECT organizer_id FROM events WHERE id = $1",
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    if (Number(event.organizer_id) !== Number(userId)) {
      throw new AppError(
        403,
        "Forbidden: You are not authorized to modify or delete this event",
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};
