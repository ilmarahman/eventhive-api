import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";
import { AppError } from "./AppError";

const auth = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next(new AppError(401, "Unauthorized access"));
  }

  const token = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : authHeader.trim();

  if (!token) {
    return next(new AppError(401, "Invalid or expired token"));
  }

  try {
    const decode = jwt.verify(token, config.jwt_secret) as JwtPayload;

    if (!decode.id || !decode.role) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    const user = await pool.query("SELECT id FROM users WHERE id=$1", [
      decode.id,
    ]);
    if (user.rowCount === 0) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    req.user = decode;
    next();
  } catch (_error) {
    next(new AppError(401, "Invalid or expired token"));
  }
};

export default auth;
