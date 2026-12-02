import { Router } from "express";
import { authController } from "./auth.controller";
import { validateBody } from "../../middleware/validate";
import { loginSchema, signupSchema } from "../../validation/schemas";

const router = Router();

router.post("/signup", validateBody(signupSchema), authController.signupUser);
router.post("/login", validateBody(loginSchema), authController.loginUser);

export const authRoute = router;
