import type { NeutronMutationReviewFileBinding } from "@intentloom/protocol/neutron-mutation-review-artifact";
import type { NeutronMutationByteCheck } from "@intentloom/protocol/neutron-mutation-verification";
import { digestGeneratedFileContent } from "../../../../../validator/src/neutron/mutation/review/neutron-mutation-review-digest.js";
import type { FileSystem } from "../../../index.js";

export async function verifyNeutronMutationCommittedBytes(input: {
  readonly root: string;
  readonly fs: FileSystem;
  readonly fileBindings: readonly NeutronMutationReviewFileBinding[];
}): Promise<readonly NeutronMutationByteCheck[]> {
  const checks: NeutronMutationByteCheck[] = [];
  for (const binding of input.fileBindings) {
    checks.push(await readCommittedByteCheck(input.root, input.fs, binding));
  }
  return checks;
}

async function readCommittedByteCheck(
  root: string,
  fs: FileSystem,
  binding: NeutronMutationReviewFileBinding,
): Promise<NeutronMutationByteCheck> {
  const fullPath = `${root}/${binding.path}`;
  try {
    if (!(await fs.exists(fullPath))) {
      return {
        path: binding.path,
        expectedContentDigest: binding.contentDigest,
        existed: false,
        matched: false,
      };
    }
    const actual = await fs.read(fullPath);
    const actualContentDigest = digestGeneratedFileContent(actual);
    return {
      path: binding.path,
      expectedContentDigest: binding.contentDigest,
      actualContentDigest,
      existed: true,
      matched: actualContentDigest === binding.contentDigest,
    };
  } catch {
    return {
      path: binding.path,
      expectedContentDigest: binding.contentDigest,
      existed: false,
      matched: false,
    };
  }
}
