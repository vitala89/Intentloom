import type { NeutronMutationVerificationEvidence } from "@intentloom/protocol/neutron-mutation-verification";
import { checksum } from "@intentloom/core";
import { canonicalNeutronMutationJson } from "../neutron-mutation-canonical.js";

export function digestNeutronMutationVerificationEvidence(
  evidence: Omit<NeutronMutationVerificationEvidence, "evidenceDigest">,
): string {
  return `sha256:${checksum(canonicalNeutronMutationJson(evidence))}`;
}
