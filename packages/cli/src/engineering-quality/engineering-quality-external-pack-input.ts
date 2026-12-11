import { readFile } from "node:fs/promises";
import type { ExternalQualityPackActivationApproval } from "@intentloom/protocol";
import {
  validateExternalQualityPackActivationApproval,
  validateExternalQualityPackImportRequest,
} from "@intentloom/validator";

export interface SpecializedPacksExternalCliInput {
  readonly payload: string;
  readonly source: unknown;
  readonly declaredPublisher: string;
  readonly declaredLicense: string;
}

async function readJsonFile(path: string): Promise<string> {
  return readFile(path, "utf8");
}

export async function resolvePayload(
  args: {
    readonly manifestFile?: string;
    readonly manifestJson?: string;
  },
  label: string,
): Promise<string> {
  if (args.manifestFile && args.manifestJson) {
    throw new Error(
      `only one of --manifest-file or --manifest-json is allowed for ${label}`,
    );
  }
  if (args.manifestFile) return readJsonFile(args.manifestFile);
  if (args.manifestJson) return args.manifestJson;
  throw new Error(
    `--manifest-file or --manifest-json is required for ${label}`,
  );
}

export async function resolveApproval(args: {
  readonly approvalFile?: string;
  readonly approvalJson?: string;
}): Promise<ExternalQualityPackActivationApproval> {
  if (args.approvalFile && args.approvalJson) {
    throw new Error(
      "only one of --approval-file or --approval-json is allowed",
    );
  }
  let raw: string;
  if (args.approvalFile) raw = await readJsonFile(args.approvalFile);
  else if (args.approvalJson) raw = args.approvalJson;
  else
    throw new Error(
      "--approval-file or --approval-json is required for activate",
    );
  return validateExternalQualityPackActivationApproval(JSON.parse(raw));
}

function parseImportInput(input: SpecializedPacksExternalCliInput) {
  return validateExternalQualityPackImportRequest({
    schemaVersion: "urn:intentloom:schema:engineering-quality-pack-import:1",
    payload: input.payload,
    source: input.source,
    declaredPublisher: input.declaredPublisher,
    declaredLicense: input.declaredLicense,
  });
}

export function previewInput(input: SpecializedPacksExternalCliInput) {
  const parsed = parseImportInput(input);
  return {
    payload: parsed.payload,
    source: parsed.source,
    declaredPublisher: parsed.declaredPublisher,
    declaredLicense: parsed.declaredLicense,
  };
}
