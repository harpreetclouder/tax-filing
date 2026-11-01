import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { ValidateFunction } from "ajv-draft-04";
import { reject } from "./errors.js";
import { repoRoot } from "./repo-root.js";

const require = createRequire(import.meta.url);

type Draft04Ajv = {
  compile: (schema: object) => ValidateFunction;
};

const Ajv = require("ajv-draft-04") as new (opts?: { allErrors?: boolean; strict?: boolean }) => Draft04Ajv;

export const ITR1_SCHEMA_SHA256 =
  "6a0ef9f64065431879dcc724869d8455a640bcf11279d1818eb19f11448ce763";

export const ITR1_SCHEMA_FILE = "ITR-1_2026_Main_V1.1.json";

type SchemaDocument = {
  definitions?: {
    EmployerOrDeductorOrCollectDetl?: {
      properties?: {
        TAN?: {
          pattern?: string;
        };
      };
    };
  };
};

type LoadedSchema = {
  document: SchemaDocument;
  tanPattern: string;
};

let loaded: LoadedSchema | undefined;
let validateFn: ValidateFunction | undefined;

export function itr1SchemaPath(): string {
  return path.join(repoRoot(), "schemas", "itr", "ay-2026-27", ITR1_SCHEMA_FILE);
}

function loadSchema(): LoadedSchema {
  if (loaded !== undefined) {
    return loaded;
  }

  const bytes = readFileSync(itr1SchemaPath());
  const hash = createHash("sha256").update(bytes).digest("hex");
  if (hash !== ITR1_SCHEMA_SHA256) {
    reject("SCHEMA_HASH_MISMATCH", "ITR-1 schema file hash does not match the SOURCE.md pin");
  }

  const document = JSON.parse(bytes.toString("utf8")) as SchemaDocument;
  const tanPattern = document.definitions?.EmployerOrDeductorOrCollectDetl?.properties?.TAN?.pattern;
  if (typeof tanPattern !== "string" || tanPattern.length === 0) {
    reject("SCHEMA_INVALID", "ITR-1 schema is missing the TAN pattern");
  }

  loaded = { document, tanPattern };
  return loaded;
}

function validator(): ValidateFunction {
  if (validateFn !== undefined) {
    return validateFn;
  }

  const ajv = new Ajv({ allErrors: true, strict: false });
  const compiled = ajv.compile(loadSchema().document);
  validateFn = compiled;
  return compiled;
}

export function validateItr1Schema(payload: unknown): boolean {
  return validator()(payload) === true;
}

export function employerTanMatchesSchema(tan: string): boolean {
  return new RegExp(`^(?:${loadSchema().tanPattern})$`).test(tan);
}
