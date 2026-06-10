import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { auth } from "../config/firebase.js";
import { env } from "../config/env.js";

const signToken = (email: string, uid?: string) =>
  jwt.sign({ email, uid }, env.jwtSecret, { expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"] });

export const login = async (email: string, password: string, firebaseIdToken?: string) => {
  if (firebaseIdToken) {
    const decoded = await auth.verifyIdToken(firebaseIdToken);
    return {
      token: signToken(decoded.email ?? email, decoded.uid),
      user: { email: decoded.email ?? email, uid: decoded.uid }
    };
  }

  const emailMatches = email.toLowerCase() === env.adminEmail.toLowerCase();
  const passwordMatches =
    env.adminPassword.startsWith("$2") ?
      await bcrypt.compare(password, env.adminPassword) :
      password === env.adminPassword;

  if (!emailMatches || !passwordMatches) {
    const error = new Error("Invalid credentials") as Error & { statusCode: number };
    error.statusCode = 401;
    throw error;
  }

  return {
    token: signToken(email),
    user: { email }
  };
};
