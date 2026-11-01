import { reject } from "./errors.js";
import { hashPayload, payloadBytes } from "./hash.js";
import { transitionPrep, type ItrPrep } from "./prep-state.js";

export type DownloadApprovedBytesInput = {
  prep: ItrPrep;
  payload: unknown;
  downloadEnabled: boolean;
  downloadedAt?: string;
};

export type DownloadApprovedBytesResult = {
  bytes: Buffer;
  prep: ItrPrep;
};

export function downloadApprovedBytes(input: DownloadApprovedBytesInput): DownloadApprovedBytesResult {
  if (input.downloadEnabled !== true) {
    reject("DOWNLOAD_DISABLED", "download is feature-flagged off");
  }
  if (input.prep.state !== "APPROVED" && input.prep.state !== "DOWNLOADED") {
    reject("NOT_APPROVED", "download requires approval");
  }
  if (input.prep.approvedHash === undefined) {
    reject("NOT_APPROVED", "download requires an approved payload hash");
  }

  const hash = hashPayload(input.payload);
  if (hash !== input.prep.approvedHash || hash !== input.prep.payloadHash) {
    reject("PAYLOAD_HASH_MISMATCH", "download bytes must match the approved hash");
  }

  const next = transitionPrep(input.prep, "DOWNLOADED");
  const downloaded: ItrPrep = { ...next };
  if (input.downloadedAt !== undefined) {
    downloaded.downloadedAt = input.downloadedAt;
  } else if (next.downloadedAt === undefined) {
    downloaded.downloadedAt = new Date().toISOString();
  }
  return { bytes: payloadBytes(input.payload), prep: downloaded };
}
