import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "hb_admin_auth";
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

const MIN_PASSWORD_LENGTH = 12;
const MIN_SECRET_LENGTH = 32;

/** null when the secrets are missing or too weak: login then stays closed. */
function readConfig() {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (password.length < MIN_PASSWORD_LENGTH || secret.length < MIN_SECRET_LENGTH) return null;
  return { username, password, secret };
}

type Config = NonNullable<ReturnType<typeof readConfig>>;

/** Constant-time comparison; hashing first hides the length as well. */
function safeEqual(a: string, b: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

/** The password is part of the key, so changing it signs everybody out. */
function sign(expires: string, { username, password, secret }: Config) {
  return createHmac("sha256", secret)
    .update(JSON.stringify([expires, username, password]))
    .digest("base64url");
}

export function isAdminConfigured() {
  return readConfig() !== null;
}

export function verifyCredentials(username: unknown, password: unknown) {
  const config = readConfig();
  if (!config || typeof username !== "string" || typeof password !== "string") return false;
  const usernameOk = safeEqual(username, config.username);
  const passwordOk = safeEqual(password, config.password);
  return usernameOk && passwordOk;
}

/** Session token: "<expiry in unix seconds>.<signature>". */
export function createSessionToken() {
  const config = readConfig();
  if (!config) throw new Error("Admin secrets are not configured");
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return `${expires}.${sign(expires, config)}`;
}

export async function isAuthorized() {
  const config = readConfig();
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!config || !token) return false;

  const [expires, signature, ...rest] = token.split(".");
  if (rest.length > 0 || !signature || !/^\d+$/.test(expires)) return false;
  if (Number(expires) * 1000 <= Date.now()) return false;
  return safeEqual(signature, sign(expires, config));
}
