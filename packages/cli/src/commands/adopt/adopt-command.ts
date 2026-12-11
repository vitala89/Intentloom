import { cwd } from "node:process";
import {
  adoptProject,
  applyProjectAdoption,
  nodeFileSystem,
  planProjectAdoption,
  type AdoptionProposal,
  type FileSystem,
  type TransactionOptions,
} from "@intentloom/application";
import { resolveWithin } from "@intentloom/core";
import {
  parseAdoptionPlan,
  stableStringify,
  type AdoptionPlan,
} from "@intentloom/core/adoption";
import { createCliArtifactValidator } from "../../project/project-metadata.js";
import { formatGovernanceAdoptionPlan } from "../../output/output-governance-adoption.js";
import { formatAdoptionProposal } from "../../output/output-formatters.js";
import { parseAdoptArguments } from "./adopt-parse.js";
import {
  buildProjectMutationOptions,
  loadInvalidProjectMetadata,
} from "../../project/project-command-context.js";

export type AdoptCliExitCode = 0 | 2 | 3 | 4 | 5;

export interface AdoptCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface AdoptCliDependencies {
  readonly catalogRoot: string;
  readonly fileSystem?: FileSystem;
  readonly transactionOptions?: TransactionOptions;
}

export async function runAdoptCommand(
  args: readonly string[],
  dependencies: AdoptCliDependencies,
  io: AdoptCliIo,
): Promise<AdoptCliExitCode> {
  const parsed = parseAdoptArguments(args);
  const fileSystem = dependencies.fileSystem ?? nodeFileSystem;
  const root = parsed.values.get("--root") ?? cwd();
  const validator = await createCliArtifactValidator(dependencies.catalogRoot);
  const invalidMetadata = await loadInvalidProjectMetadata(
    "adopt",
    root,
    fileSystem,
    validator,
  );

  if (parsed.flags.has("--plan")) {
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
    if (
      parsed.flags.has("--strict") &&
      (!plan.automaticApplyAllowed ||
        plan.findings.some(
          (finding) =>
            finding.status === "ambiguous" || finding.status === "conflicting",
        ))
    ) {
      return 3;
    }
    return 0;
  }

  if (parsed.values.has("--apply")) {
    const planFile = parsed.values.get("--apply")!;
    const planPath = resolveWithin(root, planFile);
    if (!(await fileSystem.exists(planPath))) {
      io.stderr(`Adoption plan file not found: ${planFile}\n`);
      return 3;
    }
    const rawPlan = await fileSystem.read(planPath);
    let plan: AdoptionPlan;
    try {
      plan = parseAdoptionPlan(rawPlan);
    } catch (err) {
      io.stderr(
        `Invalid adoption plan file: ${err instanceof Error ? err.message : String(err)}\n`,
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
        `Adoption apply status: ${applyResult.status}\n` +
          `Applied operations: ${applyResult.appliedOperations.length}\n` +
          `Created files: ${applyResult.createdFiles.length}\n` +
          `Updated files: ${applyResult.updatedFiles.length}\n` +
          (applyResult.error ? `Error: ${applyResult.error}\n` : ""),
      );
    }
    if (
      applyResult.status === "stale-hash" ||
      applyResult.status === "failed"
    ) {
      return 3;
    }
    if (applyResult.status === "rolled-back") {
      return 4;
    }
    return 0;
  }

  const options = await buildProjectMutationOptions({
    command: "adopt",
    root,
    fileSystem,
    validator,
    catalogRoot: dependencies.catalogRoot,
    dryRun: parsed.flags.has("--dry-run"),
    invalidMetadata,
    profileFlag: parsed.values.get("--profile"),
    profileFlagProvided: parsed.values.has("--profile"),
    adaptersFlag: parsed.values.get("--adapters"),
    mappingValues: parsed.mappingValues,
  });
  const result = await adoptProject(
    options,
    fileSystem,
    dependencies.transactionOptions,
  );
  io.stdout(
    parsed.flags.has("--json")
      ? JSON.stringify(result, null, 2)
      : formatAdoptionProposal(result as AdoptionProposal),
  );
  const adoption = result as AdoptionProposal;
  if (adoption.transactionOutcome?.status === "failed")
    return adoption.transactionOutcome.rollbackCompleted ? 4 : 5;
  return adoption.applicationStatus === "blocked" ||
    adoption.applicationStatus === "failed-restored" ||
    adoption.applicationStatus === "failed-incomplete" ||
    adoption.diagnostics.length > 0 ||
    adoption.items.some(
      (item) => item.manualDecisionRequired || item.action === "conflict",
    )
    ? 3
    : 0;
}
