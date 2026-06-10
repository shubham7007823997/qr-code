import type { Request, Response } from "express";
import { login } from "../services/auth.service.js";

export const loginController = async (req: Request, res: Response) => {
  const { email, password, firebaseIdToken } = req.body;
  const result = await login(email, password, firebaseIdToken);
  res.json(result);
};
