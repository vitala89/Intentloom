import type {
  ParsedSpecializedPacksFlags,
  SpecializedPacksParseState,
} from "./specialized-packs-parse-contracts.js";

export function assembleParsedSpecializedPacksFlags(
  state: SpecializedPacksParseState,
): ParsedSpecializedPacksFlags {
  return {
    json: state.json,
    ...(state.root !== undefined ? { root: state.root } : {}),
    ...(state.packId !== undefined ? { packId: state.packId } : {}),
    ...(state.packIds !== undefined ? { packIds: state.packIds } : {}),
    ...(state.manifestFile !== undefined
      ? { manifestFile: state.manifestFile }
      : {}),
    ...(state.manifestJson !== undefined
      ? { manifestJson: state.manifestJson }
      : {}),
    ...(state.sourceJson !== undefined ? { sourceJson: state.sourceJson } : {}),
    ...(state.approvalFile !== undefined
      ? { approvalFile: state.approvalFile }
      : {}),
    ...(state.approvalJson !== undefined
      ? { approvalJson: state.approvalJson }
      : {}),
    ...(state.declaredPublisher !== undefined
      ? { declaredPublisher: state.declaredPublisher }
      : {}),
    ...(state.declaredLicense !== undefined
      ? { declaredLicense: state.declaredLicense }
      : {}),
  };
}
