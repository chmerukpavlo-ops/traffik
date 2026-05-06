import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

import { env } from "@/lib/env";

const encoder = new TextEncoder();
const secret = encoder.encode(env.AUTH_SECRET);

export type SessionPayload = {
  userId: string;
  role: "USER" | "ADMIN";
  email: string;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifySession(token: string) {
  const { payload } = await jwtVerify(token, secret);
  return payload as SessionPayload;
}
