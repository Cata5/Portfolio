import crypto from "crypto";

let warnedInsecureDefault = false;

/**
 * Resolves the admin password.
 *
 * Production fails closed: with `ADMIN_PASSWORD` unset the app accepts no
 * admin sessions at all. Development keeps the historical "admin" default so
 * the console is usable locally, but logs a loud warning once.
 */
function resolveAdminPassword(): string | null {
  const fromEnv = process.env.ADMIN_PASSWORD;
  if (fromEnv && fromEnv.trim().length > 0) return fromEnv;

  if (process.env.NODE_ENV !== "production") {
    if (!warnedInsecureDefault) {
      warnedInsecureDefault = true;
      console.warn(
        "[auth] ADMIN_PASSWORD is not set — falling back to the insecure development default (\"admin\"). " +
          "Set ADMIN_PASSWORD before deploying; production refuses the default."
      );
    }
    return "admin";
  }

  return null;
}

/**
 * Validates a provided password or token against ADMIN_PASSWORD using
 * timing-safe buffer comparison to prevent timing attacks.
 */
export function verifyAdminAuth(providedSecret: string | null | undefined): boolean {
  if (!providedSecret) return false;
  const adminPassword = resolveAdminPassword();
  if (!adminPassword) return false;

  const a = crypto.createHash("sha256").update(providedSecret).digest();
  const b = crypto.createHash("sha256").update(adminPassword).digest();

  return crypto.timingSafeEqual(a, b);
}

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

/**
 * Issues a short-lived bearer token so the browser never has to keep the
 * admin passphrase. The token is HMAC-signed with the server secret and
 * expires after eight hours (or immediately when ADMIN_PASSWORD rotates).
 */
export function createAdminSessionToken(now = Date.now()): string | null {
  const secret = resolveAdminPassword();
  if (!secret) return null;

  const expires = now + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(18).toString("base64url");
  const payload = `${expires}.${nonce}`;
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

/** Validates a session token without ever accepting the raw passphrase. */
export function verifyAdminSessionToken(
  token: string | null | undefined,
): boolean {
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresRaw, nonce, signature] = parts;
  if (!expiresRaw || !nonce || !signature) return false;

  const expires = Number(expiresRaw);
  if (!Number.isSafeInteger(expires) || expires <= Date.now()) return false;

  const secret = resolveAdminPassword();
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${expiresRaw}.${nonce}`)
    .digest();
  let provided: Buffer;
  try {
    provided = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }

  if (provided.length !== expected.length) return false;
  return crypto.timingSafeEqual(provided, expected);
}

/**
 * Extracts bearer token from the Authorization header of an incoming Request.
 */
export function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.slice(7).trim();
}
