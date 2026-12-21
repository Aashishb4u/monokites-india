import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

const COOKIE = "monokite_admin";
const MAX_AGE = 60 * 60 * 24 * 7;
const env = process.env;

const sha = (s: string) => createHash("sha256").update(s).digest();
const sign = (v: string) => createHmac("sha256", env.ADMIN_SESSION_SECRET ?? "").update(v).digest("hex");
const safeEq = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

/** Login is disabled until all three env vars are set. */
export const authConfigured = () => !!(env.ADMIN_EMAIL && env.ADMIN_PASSWORD && (env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32);

export const checkCredentials = (email: string, password: string) =>
  authConfigured() && safeEq(email.trim().toLowerCase(), env.ADMIN_EMAIL!.trim().toLowerCase()) && safeEq(password, env.ADMIN_PASSWORD!);

export async function startSession() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true, sameSite: "strict", secure: env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE,
  });
}

export const endSession = async () => void (await cookies()).delete(COOKIE);

export async function isAdmin() {
  if (!authConfigured()) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, mac] = v.split(".");
  return !!exp && !!mac && safeEq(mac, sign(exp)) && Number(exp) > Date.now();
}

// shortcut: in-memory throttle, per process. pm2 runs one instance; move to the DB if you scale out.
const fails = new Map<string, number[]>();
const clientIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
export async function loginBlocked() {
  const recent = (fails.get(await clientIp()) ?? []).filter((t) => Date.now() - t < 15 * 60_000);
  return recent.length >= 5;
}
export async function recordLoginFailure() {
  const ip = await clientIp();
  fails.set(ip, [...(fails.get(ip) ?? []).filter((t) => Date.now() - t < 15 * 60_000), Date.now()]);
}
