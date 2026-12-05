import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const keyBytes = 64;

export async function hashCmsPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const hash = (await derive(password, salt, keyBytes)) as Buffer;
  return `scrypt:${salt}:${hash.toString("hex")}`;
}

export async function verifyCmsPassword(
  password: string,
  encoded: string | null | undefined
): Promise<boolean> {
  const match = encoded?.match(/^scrypt:([a-f0-9]{32}):([a-f0-9]{128})$/);
  const salt = match?.[1] ?? "00000000000000000000000000000000";
  const hash = (await derive(password, salt, keyBytes)) as Buffer;
  return match ? timingSafeEqual(hash, Buffer.from(match[2], "hex")) : false;
}
