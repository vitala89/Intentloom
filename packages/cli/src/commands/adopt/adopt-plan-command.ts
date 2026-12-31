import { planProjectAdoption } from "@intentloom/application";
import { resolveWithin } from "@intentloom/core";
import { stableStringify, type AdoptionPlan } from "@intentloom/core/adoption";
import { formatGovernanceAdoptionPlan } from "../../output/output-governance-adoption.js";
import type {
  AdoptCliExitCode,
  AdoptCommandContext,
} from "./adopt-contracts.js";

export async function runAdoptPlanCommand(
  context: AdoptCommandContext,
): Promise<AdoptCliExitCode> {
  const { parsed, root, fileSystem, io } = context;
  const plan = await planProjectAdoption({ root }, fileSystem);
  const outputText = parsed.flags.has("--json")
    ? stableStringify(plan)
    : formatGovernanceAdoptionPlan(plan);
  const outputPath = parsed.values.get("--output");
  if (outputPath !== undefined) {
    const targetPath = resolveWithin(root, outputPath);
    await fileSystem.write(targetPath, outputText);
  }
  io.stdout(`${outputText}\n`);
  if (parsed.flags.has("--strict") && planFailsStrictMode(plan)) {
    return 3;
  }
  return 0;
}

function planFailsStrictMode(plan: AdoptionPlan): boolean {
  return (
    !plan.automaticApplyAllowed ||
    plan.findings.some(
      (finding) =>
        finding.status === "ambiguous" || finding.status === "conflicting",
    )
  );
}
