import type { NextFunction, Request, Response } from "express";
import { AppError } from "./AppError";

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (error instanceof AppError) {
    const body: {
      success: false;
      message: string;
      errors?: { field: string; message: string }[];
    } = {
      success: false,
      message: error.message,
    };

    if (error.errors) body.errors = error.errors;
    return res.status(error.statusCode).json(body);
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
