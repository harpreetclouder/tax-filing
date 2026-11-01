import { createHash } from "node:crypto";

export function payloadBytes(payload: unknown): Buffer {
  return Buffer.from(JSON.stringify(payload), "utf8");
}

export function hashPayload(payload: unknown): string {
  return createHash("sha256").update(payloadBytes(payload)).digest("hex");
}
