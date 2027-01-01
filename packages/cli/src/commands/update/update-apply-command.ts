import { applyProjectAdoption } from "@intentloom/application";
import { resolveWithin } from "@intentloom/core";
import {
  parseAdoptionPlan,
  type AdoptionPlan,
} from "@intentloom/core/adoption";
import type {
  UpdateCliExitCode,
  UpdateCommandContext,
} from "./update-contracts.js";

export async function runUpdateApplyCommand(
  context: UpdateCommandContext,
): Promise<UpdateCliExitCode> {
  const { parsed, root, fileSystem, io } = context;
  const planFile = parsed.values.get("--apply")!;
  const planPath = resolveWithin(root, planFile);
  if (!(await fileSystem.exists(planPath))) {
    io.stderr(`Update plan file not found: ${planFile}\n`);
    return 3;
  }
  const rawPlan = await fileSystem.read(planPath);
  let plan: AdoptionPlan;
  try {
    plan = parseAdoptionPlan(rawPlan);
  } catch (err) {
    io.stderr(
      `Invalid update plan file: ${err instanceof Error ? err.message : String(err)}\n`,
    );
    return 3;
  }
  const applyResult = await applyProjectAdoption(
    {
      root,
      plan,
      dryRun: parsed.flags.has("--dry-run"),
    },
    fileSystem,
  );
  if (parsed.flags.has("--json")) {
    io.stdout(`${JSON.stringify(applyResult, null, 2)}\n`);
  } else {
    io.stdout(
      `Pack update apply status: ${applyResult.status}\n` +
        `Applied operations: ${applyResult.appliedOperations.length}\n` +
        `Created files: ${applyResult.createdFiles.length}\n` +
        `Updated files: ${applyResult.updatedFiles.length}\n` +
        (applyResult.error ? `Error: ${applyResult.error}\n` : ""),
    );
  }
  if (applyResult.status === "stale-hash" || applyResult.status === "failed") {
    return 3;
  }
  if (applyResult.status === "rolled-back") {
    return 4;
  }
  return 0;
}
