import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { validateItr1Schema } from "@tax-platform/itr-compiler";
import type { ValidateFunction } from "ajv-draft-04";
import { reject } from "./errors.js";
import { repoRoot } from "./repo-root.js";

const require = createRequire(import.meta.url);

type Draft04Ajv = {
  compile: (schema: object) => ValidateFunction;
};

const Ajv = require("ajv-draft-04") as new (opts?: { allErrors?: boolean; strict?: boolean }) => Draft04Ajv;

export const ITR2_SCHEMA_SHA256 =
  "4e34389cb1cb1a0d9261fc6db8594d9bdfaf761f13d4af6b84c1862510e2aeeb";

export const ITR2_SCHEMA_FILE = "ITR-2_2026_Main_V1.2.json";

export type SchemaForm = "ITR-1" | "ITR-2";

let itr2ValidateFn: ValidateFunction | undefined;

export function itr2SchemaPath(): string {
  return path.join(repoRoot(), "schemas", "itr", "ay-2026-27", ITR2_SCHEMA_FILE);
}

function itr2Validator(): ValidateFunction {
  if (itr2ValidateFn !== undefined) {
    return itr2ValidateFn;
  }
  const bytes = readFileSync(itr2SchemaPath());
  const hash = createHash("sha256").update(bytes).digest("hex");
  if (hash !== ITR2_SCHEMA_SHA256) {
    reject("SCHEMA_HASH_MISMATCH", "ITR-2 schema file hash does not match SOURCE.md");
  }
  const ajv = new Ajv({ allErrors: true, strict: false });
  itr2ValidateFn = ajv.compile(JSON.parse(bytes.toString("utf8")) as object);
  return itr2ValidateFn;
}

export function validateAgainstSchema(payload: unknown, form: SchemaForm): boolean {
  if (form === "ITR-1") {
    return validateItr1Schema(payload);
  }
  return itr2Validator()(payload) === true;
}
