import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Signed session cookie: "admin.<expiry>.<signature>"
export const ADMIN_COOKIE = "bs_admin";
const MAX_AGE = 60 * 60 * 8; // 8 hours

export const sessionCookieOptions = {
  httpOnly: true, // not readable from JavaScript
  secure: process.env.NODE_ENV === "production", // HTTPS only in production
  sameSite: "strict",
  path: "/",
  maxAge: MAX_AGE,
};

function getConfig() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!password) throw new Error("ADMIN_PASSWORD is missing in .env.local");
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET is missing or shorter than 32 characters");
  }
  return { password, secret };
}

// Constant-time comparison (avoids guessing the password by timing)
function safeEqual(a, b) {
  const ha = createHash("sha256").update(String(a)).digest();
  const hb = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

// The password is part of the key: changing it logs out every open session.
function sign(value) {
  const { password, secret } = getConfig();
  return createHmac("sha256", `${secret}:${password}`).update(value).digest("base64url");
}

export function checkPassword(input) {
  const { password } = getConfig();
  return typeof input === "string" && input.length > 0 && safeEqual(input, password);
}

export function createSessionToken() {
  const payload = `admin.${Date.now() + MAX_AGE * 1000}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token) {
  if (typeof token !== "string") return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot < 0) return false;

  const payload = token.slice(0, lastDot);
  const signature = token.slice(lastDot + 1);
  if (!safeEqual(signature, sign(payload))) return false;

  const expiresAt = Number(payload.split(".")[1]);
  return Number.isFinite(expiresAt) && expiresAt > Date.now();
}

/** true if the current request carries a valid admin session */
export async function isAdmin() {
  const store = await cookies();
  try {
    return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
  } catch (error) {
    console.error("[admin-auth]", error.message);
    return false;
  }
}