import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export interface AuthenticatedRequest extends Request {
  user?: { email: string; uid?: string; provider: "jwt" | "firebase" };
}

export const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing bearer token" });
  }

  try {
    const payload = jwt.verify(header.slice(7), env.jwtSecret) as { email: string; uid?: string };
    req.user = { email: payload.email, uid: payload.uid, provider: "jwt" };
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
