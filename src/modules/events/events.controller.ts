import type { NextFunction, Request, Response } from "express";
import { eventsService } from "./events.service";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizerId = Number(req.user?.id);
    const result = await eventsService.createEventIntoDB(req.body, organizerId);

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    return next(error);
  }
};

const getAllEvents = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await eventsService.getAllEventsFromDB();
    return res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    return next(error);
  }
};

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id as string;
    const event = await eventsService.getSingleEventFromDB(id);

    return res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    return next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const result = await eventsService.updateEventIntoDB(req.body, id);
    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    return next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    await eventsService.deleteSingleEventFromDB(id);
    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    return next(error);
  }
};

export const eventsController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
