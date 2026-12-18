import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export const rollPattern = /^[0-9]{2}08[0-9]{3}$/;
export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, hash) => (error ? reject(error) : resolve(hash)),
    ),
  );
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + (await derive(password, salt)).toString("hex");
}
export async function matchesPassword(password: string, stored?: string) {
  const [salt, hash] = (stored ?? "").split(":");
  const actual = await derive(password, salt || "unknown-account");
  const expected = Buffer.from(hash ?? "", "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}
