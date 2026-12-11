import type { EngineeringQualityPolicy } from "@intentloom/protocol";
import {
  getEffectiveEngineeringQualityPolicy,
  prepareEngineeringQualityBaseline,
  prepareEngineeringQualityDecompositionPlan,
} from "@intentloom/application";
import type { WorkspaceCommandResult } from "../engineering-workspace/engineering-workspace-command-result.js";

export function runQualityCliCommand(
  command:
    "show" | "check" | "explain" | "baseline-preview" | "decomposition-plan",
  args: {
    readonly json?: boolean;
    readonly ruleId?: string;
    readonly filePath?: string;
    readonly fileContent?: string;
    readonly policy?: EngineeringQualityPolicy;
  },
): WorkspaceCommandResult {
  const json = args.json ?? false;

  if (command === "show") {
    const policy = args.policy ?? getEffectiveEngineeringQualityPolicy();
    const stdout = json
      ? JSON.stringify(policy, null, 2)
      : `Policy: ${policy.policyId} (v${policy.profileName})`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "explain") {
    if (!args.ruleId) {
      return {
        exitCode: 1,
        stdout: "",
        stderr: "Error: --ruleId is required for explain command",
      };
    }
    const explanation = {
      ruleId: args.ruleId,
      summary: `Explanation for rule ${args.ruleId}`,
      severity: "warning",
    };
    const stdout = json
      ? JSON.stringify(explanation, null, 2)
      : `Rule: ${explanation.ruleId}\n${explanation.summary}`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "baseline-preview") {
    const preview = prepareEngineeringQualityBaseline({
      projectId: "my-project",
      policyId: "balanced",
      reason: "Legacy baseline snapshot",
      owner: "@team/core",
      findings: [],
    });
    const stdout = json
      ? JSON.stringify(preview, null, 2)
      : `Baseline Preview: ${preview.policyId} (${preview.candidateItems.length} candidate items)`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "decomposition-plan") {
    return renderDecompositionPlan(args, json);
  }

  return { exitCode: 1, stdout: "", stderr: `Unknown command: '${command}'` };
}

function renderDecompositionPlan(
  args: { readonly filePath?: string; readonly fileContent?: string },
  json: boolean,
): WorkspaceCommandResult {
  if (!args.filePath || !args.fileContent) {
    return {
      exitCode: 1,
      stdout: "",
      stderr:
        "Error: filePath and fileContent are required for decomposition-plan",
    };
  }
  const plan = prepareEngineeringQualityDecompositionPlan({
    projectId: "my-project",
    taskId: "task-1",
    evidence: {
      artifactPath: args.filePath,
      currentLines: 320,
      preferredLimit: 250,
      hardLimit: 400,
      responsibilities: [
        {
          id: "core-domain",
          name: "core-domain",
          cohesion: "high",
          measuredLines: 120,
          description: "Core domain logic",
          publicApiSymbols: ["CoreModel"],
          testIds: ["test-core"],
        },
        {
          id: "serializer",
          name: "serializer",
          cohesion: "high",
          measuredLines: 100,
          description: "Serialization and mapping",
          publicApiSymbols: ["serialize"],
          testIds: ["test-serializer"],
        },
      ],
      dependencies: [],
      publicApi: [],
      tests: [],
    },
  });
  const stdout = json
    ? JSON.stringify(plan, null, 2)
    : `Decomposition Plan for ${plan.evidence.artifactPath}: ${plan.options.length} options`;
  return { exitCode: 0, stdout, stderr: "" };
}
