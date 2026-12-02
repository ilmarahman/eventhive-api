import type { NextFunction, Request, Response } from "express";
import { AppError } from "./AppError";

export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user || !user.role) {
      throw new AppError(401, "Unauthorized access");
    }

    if (!allowedRoles.includes(user.role)) {
      throw new AppError(
        403,
        `Access denied. Role '${user.role}' is not authorized to perform this action.`,
      );
    }

    next();
  };
};
