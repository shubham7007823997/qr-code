import { Router } from "express";
import { loginController } from "../controllers/auth.controller.js";
import { asyncHandler } from "../utils/async-handler.js";
import { loginSchema } from "../utils/validators.js";
import { validate } from "../middleware/validate.js";

export const authRouter = Router();

authRouter.post("/login", validate(loginSchema), asyncHandler(loginController));
