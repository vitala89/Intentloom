import {
  listSkillProposals,
  type SkillProposalState,
  type TrustClass,
} from "@intentloom/application";
import type {
  ProposalCliExitCode,
  ProposalCommandContext,
} from "./proposal-contracts.js";

export async function runProposalListCommand(
  context: ProposalCommandContext,
): Promise<ProposalCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const rawState = values.get("--state");
  const state = rawState as SkillProposalState | undefined;
  const rawTrust = values.get("--trust-class");
  const trustClass = rawTrust as TrustClass | undefined;
  const proposals = await listSkillProposals(
    {
      root,
      ...(state !== undefined ? { state } : {}),
      ...(trustClass !== undefined ? { trustClass } : {}),
    },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(proposals, null, 2));
  } else {
    const lines = proposals.map(
      (p) =>
        `- [${p.id}] ${p.name} (v${p.version}) [State: ${p.state}] (Trust: ${p.trustClass})`,
    );
    io.stdout(lines.join("\n"));
  }
  return 0;
}
