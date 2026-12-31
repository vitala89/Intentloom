import { createHash } from "node:crypto";
import type {
  SkillMutationPlan,
  SkillProposalState,
} from "@intentloom/protocol";

export function computeSkillMutationPlanChecksum(plan: {
  readonly id: string;
  readonly action: SkillMutationPlan["action"];
  readonly proposalId: string;
  readonly targetState: SkillProposalState;
  readonly approvalEvidence?: string;
}): string {
  const payload = `${plan.id}:${plan.action}:${plan.proposalId}:${plan.targetState}:${plan.approvalEvidence ?? ""}`;
  return createHash("sha256").update(payload).digest("hex");
}
