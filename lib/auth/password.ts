import "server-only";

import { createHash, scrypt, timingSafeEqual } from "node:crypto";

const HASH_PATTERN =
  /^scrypt:(\d+):(\d+):(\d+):([A-Za-z0-9_-]+):([A-Za-z0-9_-]+)$/;

function deriveScryptKey(
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number },
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, options, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

export function timingSafeCompare(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export async function verifyAdminPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const match = HASH_PATTERN.exec(storedHash);

  if (!match) {
    return false;
  }

  const [, cost, blockSize, parallelization, encodedSalt, encodedHash] = match;
  const expected = Buffer.from(encodedHash, "base64url");
  const salt = Buffer.from(encodedSalt, "base64url");

  if (expected.length !== 64 || salt.length < 16) {
    return false;
  }

  const derived = await deriveScryptKey(password, salt, expected.length, {
    N: Number(cost),
    r: Number(blockSize),
    p: Number(parallelization),
    maxmem: 64 * 1024 * 1024,
  });

  return timingSafeEqual(expected, derived);
}
