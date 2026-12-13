import { randomUUID, webcrypto } from "node:crypto";

type TokenType = "access" | "refresh";

type TokenPayload = {
  exp: number;
  iat: number;
  jti: string;
  sid: string;
  persistent?: boolean;
  role: "admin";
  sub: string;
  type: TokenType;
};

export type AdminSession = Pick<
  TokenPayload,
  "role" | "sub" | "sid" | "jti" | "exp"
> & { persistent?: boolean };

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REMEMBERED_REFRESH_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;
export const SESSION_REFRESH_TOKEN_TTL_SECONDS = 8 * 60 * 60;

export const AUTH_COOKIES = {
  access: "portfolio_admin_access",
  refresh: "portfolio_admin_refresh",
} as const;

let cachedSigningKey: { secret: string; key: Promise<CryptoKey> } | null = null;

export function isAuthSecretConfigured(): boolean {
  const secret = process.env.AUTH_JWT_SECRET;
  return typeof secret === "string" && secret.length >= 32;
}

function encodeBase64Url(value: Uint8Array | string): string {
  const bytes =
    typeof value === "string" ? new TextEncoder().encode(value) : value;
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

function decodeBase64UrlBytes(value: string): Uint8Array {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
}

function decodeBase64Url(value: string): string {
  return new TextDecoder().decode(decodeBase64UrlBytes(value));
}

function getSecretString(): string {
  const secret = process.env.AUTH_JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_JWT_SECRET must be configured with at least 32 characters.",
    );
  }

  return secret;
}

async function getSigningKey(): Promise<CryptoKey> {
  const secret = getSecretString();

  if (!cachedSigningKey || cachedSigningKey.secret !== secret) {
    cachedSigningKey = {
      secret,
      key: webcrypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(secret),
        { hash: "SHA-256", name: "HMAC" },
        false,
        ["sign", "verify"],
      ),
    };
  }

  return cachedSigningKey.key;
}

async function sign(data: string): Promise<string> {
  const signature = await webcrypto.subtle.sign(
    "HMAC",
    await getSigningKey(),
    new TextEncoder().encode(data),
  );

  return encodeBase64Url(new Uint8Array(signature));
}

async function createToken(
  subject: string,
  type: TokenType,
  expiresInSeconds: number,
  sid: string,
  persistent = false,
) {
  const now = Math.floor(Date.now() / 1000);
  const payload: TokenPayload = {
    exp: now + expiresInSeconds,
    iat: now,
    jti: randomUUID(),
    sid,
    ...(type === "refresh" ? { persistent } : {}),
    role: "admin",
    sub: subject,
    type,
  };
  const encodedHeader = encodeBase64Url(
    JSON.stringify({ alg: "HS256", typ: "JWT" }),
  );
  const encodedPayload = encodeBase64Url(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  return { token: `${signingInput}.${await sign(signingInput)}`, payload };
}

export async function createTokenPair(
  subject: string,
  remember: boolean,
  existingSid?: string,
) {
  const sid = existingSid ?? randomUUID();
  const refreshTtl = remember
    ? REMEMBERED_REFRESH_TOKEN_TTL_SECONDS
    : SESSION_REFRESH_TOKEN_TTL_SECONDS;

  const [access, refresh] = await Promise.all([
    createToken(subject, "access", ACCESS_TOKEN_TTL_SECONDS, sid),
    createToken(subject, "refresh", refreshTtl, sid, remember),
  ]);

  return {
    accessToken: access.token,
    refreshToken: refresh.token,
    sid,
    refreshJti: refresh.payload.jti,
    refreshExpiresAt: new Date(refresh.payload.exp * 1000),
    refreshTokenMaxAge: refreshTtl,
  };
}

export async function verifyToken(
  token: string | undefined,
  expectedType: TokenType,
): Promise<AdminSession | null> {
  if (!token) {
    return null;
  }

  try {
    const [encodedHeader, encodedPayload, encodedSignature, ...rest] =
      token.split(".");

    if (
      !encodedHeader ||
      !encodedPayload ||
      !encodedSignature ||
      rest.length > 0
    ) {
      return null;
    }

    // Verify signature before parsing untrusted JSON payloads.
    const signingInput = `${encodedHeader}.${encodedPayload}`;
    const isValid = await webcrypto.subtle.verify(
      "HMAC",
      await getSigningKey(),
      decodeBase64UrlBytes(encodedSignature),
      new TextEncoder().encode(signingInput),
    );

    if (!isValid) {
      return null;
    }

    const header = JSON.parse(decodeBase64Url(encodedHeader)) as {
      alg?: string;
      typ?: string;
    };
    const payload = JSON.parse(
      decodeBase64Url(encodedPayload),
    ) as Partial<TokenPayload>;

    if (
      header.alg !== "HS256" ||
      header.typ !== "JWT" ||
      payload.type !== expectedType ||
      payload.role !== "admin" ||
      typeof payload.sub !== "string" ||
      typeof payload.sid !== "string" ||
      typeof payload.jti !== "string" ||
      typeof payload.exp !== "number" ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return {
      role: payload.role,
      sub: payload.sub,
      sid: payload.sid,
      jti: payload.jti,
      exp: payload.exp,
      ...(expectedType === "refresh"
        ? { persistent: payload.persistent === true }
        : {}),
    } satisfies AdminSession;
  } catch {
    return null;
  }
}
