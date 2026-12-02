import jwt, { type SignOptions } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { pool } from "../../db";
import config from "../../config";
import { AppError } from "../../middleware/AppError";

interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role?: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

const signupUserIntoDB = async (payload: SignupPayload) => {
  const { name, email, password } = payload;
  const role = payload.role || "attendee";

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rowCount !== 0) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};

const loginUserIntoDB = async (payload: LoginPayload) => {
  const { email, password } = payload;

  const user = await pool.query("SELECT * FROM users WHERE email=$1", [email]);

  if (user.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  } as SignOptions);

  return {
    token: accessToken,
    user: {
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role,
    },
  };
};

export const authService = {
  signupUserIntoDB,
  loginUserIntoDB,
};
