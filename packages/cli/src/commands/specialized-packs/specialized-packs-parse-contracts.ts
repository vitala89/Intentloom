export const specializedPacksUsage =
  "Usage: intentloom specialized-packs <list|detect|explain|compatibility|checks|external> " +
  "[--root PATH] [--pack-id ID] [--pack-ids a,b] [--json]";

export const specializedPacksExternalUsage =
  "Usage: intentloom specialized-packs external <preview|activate> " +
  "[--root PATH] [--manifest-file PATH|--manifest-json JSON] [--source-json JSON] " +
  "[--declared-publisher NAME] [--declared-license SPDX] " +
  "[--approval-file PATH|--approval-json JSON] [--json]";

export interface ParsedSpecializedPacksFlags {
  readonly json: boolean;
  readonly root?: string;
  readonly packId?: string;
  readonly packIds?: readonly string[];
  readonly manifestFile?: string;
  readonly manifestJson?: string;
  readonly sourceJson?: string;
  readonly approvalFile?: string;
  readonly approvalJson?: string;
  readonly declaredPublisher?: string;
  readonly declaredLicense?: string;
}

export interface SpecializedPacksParseState {
  readonly usage: string;
  json: boolean;
  root: string | undefined;
  packId: string | undefined;
  packIds: readonly string[] | undefined;
  manifestFile: string | undefined;
  manifestJson: string | undefined;
  sourceJson: string | undefined;
  approvalFile: string | undefined;
  approvalJson: string | undefined;
  declaredPublisher: string | undefined;
  declaredLicense: string | undefined;
}

export function createSpecializedPacksParseState(
  usage: string,
): SpecializedPacksParseState {
  return {
    usage,
    json: false,
    root: undefined,
    packId: undefined,
    packIds: undefined,
    manifestFile: undefined,
    manifestJson: undefined,
    sourceJson: undefined,
    approvalFile: undefined,
    approvalJson: undefined,
    declaredPublisher: undefined,
    declaredLicense: undefined,
  };
}

export function specializedPacksFlagError(
  usage: string,
  detail: string,
): Error {
  return new Error(`${usage}\n${detail}`);
}
