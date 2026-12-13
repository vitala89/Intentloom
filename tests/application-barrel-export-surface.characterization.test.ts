import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SyntaxKind } from "typescript/unstable/ast";
import { describe, expect, it } from "vitest";
import * as application from "@intentloom/application";
import { collectDependencyReport } from "../scripts/check-dependencies.mjs";
import { scannedTokens } from "../scripts/source-module-specifiers.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";
import { applicationCycles } from "./application-source-cycles.js";

const indexPath = "packages/application/src/index.ts";
const sourceRoot = "packages/application/src";

const importDeclarationCount = 17;
const barrelMetrics = { effectiveCodeLines: 488, physicalLines: 511 };

const neutronCycle = [
  "neutron/mutation/apply/neutron-mutation-apply-durable-record.ts",
  "neutron/mutation/apply/neutron-mutation-apply-store.ts",
  "neutron/mutation/verification/neutron-mutation-verification-retry-eligibility.ts",
];

const packageExports = [
  ".",
  "./model-adapter",
  "./ollama-model-adapter",
  "./neutron-runtime",
  "./neutron-read-only-loop",
  "./neutron-context-assembly",
  "./neutron-tool-router",
  "./neutron-scheduler",
  "./neutron-graph-mutation",
  "./neutron-session",
  "./engineering-assessment",
  "./engineering-quality",
];

const starSpecifiers = [
  "./task-routing.js",
  "./external-skill-import.js",
  "./harness/harness-adoption-gate.js",
  "./approved-apply-gate.js",
  "./approved-apply-engine.js",
  "./inception.js",
  "./inception/inception-discovery.js",
  "./inception/inception-blueprint.js",
  "./inception/inception-approval.js",
  "./inception/inception-scaffold-planner.js",
  "./inception/inception-scaffold-apply.js",
  "./inception/inception-actions.js",
  "./inception-flow.js",
  "./inception/inception-templates.js",
  "./harness/harness.js",
  "./extension-inspection/inspect-extension-manifest.js",
  "./propose-and-apply-extension-adoption.js",
  "./knowledge-provider.js",
  "./graphify-adapter.js",
  "./engineering-assessment.js",
  "./engineering-quality-entry.js",
];

const runtimeModuleRequests = [
  "./project-adoption/governance-adoption-plan.js",
  "./project-lifecycle/doctor-project.js",
  "./project-lifecycle/project-inspection.js",
  "./project-lifecycle/project-init.js",
  "./project-lifecycle/project-plan.js",
  "@intentloom/protocol",
  "@intentloom/core",
  "./project-conformance-summaries.js",
  "./host-file-system.js",
  "./task-routing.js",
  "./external-skill-import.js",
  "./harness/harness-adoption-gate.js",
  "./approved-apply-gate.js",
  "./approved-apply-engine.js",
  "./artifact-validation-failure.js",
  "./project-lifecycle/project-lifecycle-contracts.js",
  "./project-lifecycle/project-root.js",
  "./project-profile-detection.js",
  "./project-scan-exclusions.js",
  "./destination-collisions.js",
  "./generated-file-sync-declared.js",
  "./generated-file/generated-file-synchronization.js",
  "./project-lifecycle/project-sync.js",
  "./project-adoption/generated-file-adoption.js",
  "./feature-intent/plan-feature.js",
  "./project-adoption/governance-adoption-apply.js",
  "./project-adoption/plan-pack-update.js",
  "./skills/skill-progressive-parse.js",
  "./skills/skill-discovery.js",
  "./skills/skill-proposal-store.js",
  "./skills/skill-evaluation.js",
  "./skills/skill-mutation.js",
  "./skills/skill-procedural-memory.js",
  "./memory/semantic-ranking.js",
  "./memory/profile-store.js",
  "./memory/role-delegation.js",
  "./memory/task-session-summary-store.js",
  "./memory/task-checkpoint-store.js",
  "./memory/bounded-project-context.js",
  "./workspace/workspace-conversation-store.js",
  "./memory/persistent-memory-store.js",
  "./memory/persistent-memory-lifecycle.js",
  "./memory/persistent-memory-retrieval.js",
  "./agent-session/agent-session.js",
  "./security/security-finding-store.js",
  "./security/sarif-security-import.js",
  "./security/security-coverage.js",
  "./security/security-policy.js",
  "./security/security-baseline.js",
  "./security/security-policy-evaluation.js",
  "./security/sandbox-capability-policy.js",
  "./security/sandbox-proposal-evaluation.js",
  "./security/security-audit-report-store.js",
  "./security/continuous-security-audit.js",
  "./security/security-adapter-correlation.js",
  "./security/security-adapter-run.js",
  "./workspace/legacy-subagent-task-record.js",
  "./workspace/workspace-interactive-composition.js",
  "./workspace/workspace-proposal-lifecycle.js",
  "./workspace/workspace-local-sync.js",
  "./inception.js",
  "./inception/inception-discovery.js",
  "./inception/inception-blueprint.js",
  "./inception/inception-approval.js",
  "./inception/inception-scaffold-planner.js",
  "./inception/inception-scaffold-apply.js",
  "./inception/inception-actions.js",
  "./inception-flow.js",
  "./inception/inception-templates.js",
  "./harness/harness.js",
  "./extension-inspection/inspect-extension-manifest.js",
  "./propose-and-apply-extension-adoption.js",
  "./knowledge-provider.js",
  "./graphify-adapter.js",
  "./engineering-assessment.js",
  "./engineering-quality-entry.js",
];

const explicitExportNames = [
  "type AcceptedSecurityRisk",
  "type AdoptionAction",
  "type AdoptionApplyResult",
  "type AdoptionProposal",
  "type AdoptionProposalItem",
  "type AdoptionTransactionOutcome",
  "type AgentRoleCapabilities",
  "type AgentSessionExportResult",
  "type AgentSessionItem",
  "type AgentSessionState",
  "type AgentWorkspaceMode",
  "type ApplyProjectAdoptionOptions",
  "type Change",
  "type ChangeKind",
  "type ContextRetrievalRequest",
  "type ContextRetrievalResult",
  "type ContextSource",
  "type ContextSourceType",
  "type ContinuousSecurityAuditReport",
  "type DelegatedAgentRole",
  "type DelegationRequest",
  "type DelegationResult",
  "type DestinationCollision",
  "type DetectedProfile",
  "type DoctorCategory",
  "type DoctorError",
  "type DoctorFinding",
  "type DoctorPlan",
  "type DoctorSeverity",
  "type EngineeringProfile",
  "type EvaluationCase",
  "type EvaluationOutcome",
  "type FileSystem",
  "type GeneratedFileSyncMode",
  "type InitOptions",
  "type InspectionFindingSeverity",
  "type InspectionReadiness",
  "type InteractiveWorkspaceState",
  "type InvalidPostWriteValidation",
  "type LocalWorkspaceSyncState",
  "type MemoryClassification",
  "type MemoryRenderTarget",
  "type NeutronSubagentRole",
  "type NeutronSubagentStatus",
  "type NeutronSubagentTaskRecord",
  "type PersistentMemoryExport",
  "type PersistentMemoryItem",
  "type PersistentMemorySearchResult",
  "type Plan",
  "type PlanPackUpdateOptions",
  "type PlanProjectAdoptionOptions",
  "type PostWriteCorruptionCode",
  "type PostWriteCorruptionContext",
  "type PostWriteValidationResult",
  "type ProceduralMemoryInspection",
  "type ProceduralMemorySummary",
  "type ProfileCandidate",
  "type ProfileDefinition",
  "type ProfileDetectionResult",
  "type ProjectInspection",
  "type ProjectInspectionCapability",
  "type ProjectInspectionFinding",
  "type ProjectMapping",
  "type ProjectTimeline",
  "type ProjectTimelineOptions",
  "type RetentionState",
  "type SandboxCapabilityMode",
  "type SandboxCapabilityPolicy",
  "type SandboxCommandRule",
  "type SandboxEvaluationResult",
  "type SandboxPathRule",
  "type SarifImportResult",
  "type SecurityAdapterCategory",
  "type SecurityAdapterMetadata",
  "type SecurityAdapterResult",
  "type SecurityBaseline",
  "type SecurityBaselineCheckResult",
  "type SecurityCoverageReport",
  "type SecurityEvidence",
  "type SecurityFinding",
  "type SecurityFindingSeverity",
  "type SecurityFindingState",
  "type SecurityInvariantCheck",
  "type SecurityInvariantStatus",
  "type SecurityPolicy",
  "type SecurityPolicyEnforcementLevel",
  "type SecurityPolicyRule",
  "type SemanticRankItem",
  "type SemanticRankResult",
  "type SemanticRankingConfig",
  "type SemanticRankingProvider",
  "type SessionSummary",
  "type SkillCatalogMetadata",
  "type SkillDiscoveryDecision",
  "type SkillDiscoveryResult",
  "type SkillEvaluationResult",
  "type SkillExecutionContract",
  "type SkillLoadingLevel",
  "type SkillMutationPlan",
  "type SkillProcedure",
  "type SkillProposal",
  "type SkillProposalState",
  "type SyncDryRunResult",
  "type SyncOptions",
  "type TaskCheckpoint",
  "type TaskCheckpointState",
  "type TaskRedirectRequest",
  "type TaskResumeResult",
  "type TaskSummary",
  "type TransactionOptions",
  "type TransactionResult",
  "type TransactionStage",
  "type TrustClass",
  "type ValidPostWriteValidation",
  "type WorkspaceConversationRecord",
  "type WorkspaceMessage",
  "type WorkspaceProposalReviewResult",
  "type WorkspaceTopology",
  "value ArtifactValidationFailure",
  "value GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY",
  "value INTENTLOOM_VERSION",
  "value ProjectRootError",
  "value acceptPersistentMemory",
  "value acceptSecurityRisk",
  "value adoptProject",
  "value appendWorkspaceMessage",
  "value applyProjectAdoption",
  "value applySkillMutationPlan",
  "value applyWorkspaceProposal",
  "value assertCanonicalProjectRoot",
  "value cancelTask",
  "value checkSecurityPolicyAndBaseline",
  "value clearPersistentMemoryIndex",
  "value closeAgentSession",
  "value correlateSecurityFindings",
  "value createMemoryFileSystem",
  "value createProfile",
  "value createSkillProposal",
  "value createTaskCheckpoint",
  "value delegateTaskRole",
  "value deleteAgentSession",
  "value deleteTaskCheckpoint",
  "value destinationCollisionKey",
  "value detectProjectProfiles",
  "value diffProject",
  "value discoverSkills",
  "value dismissSecurityFinding",
  "value doctorExitCode",
  "value doctorProject",
  "value engineeringProfiles",
  "value evaluateProjectEngineeringConformance",
  "value evaluateProposalAgainstSandbox",
  "value evaluateSkillProposal",
  "value exportAgentSession",
  "value exportPersistentMemory",
  "value findDestinationCollisions",
  "value forgetPersistentMemory",
  "value getAgentSession",
  "value getBoundedProjectContext",
  "value getInteractiveWorkspaceState",
  "value getNeutronSubagentTask",
  "value getPersistentMemoryItem",
  "value getProfile",
  "value getSandboxCapabilityPolicy",
  "value getSecurityAuditReport",
  "value getSecurityBaseline",
  "value getSecurityCoverageReport",
  "value getSecurityFinding",
  "value getSecurityPolicy",
  "value getSemanticRankingConfig",
  "value getSkillAtLevel",
  "value getSkillEvaluation",
  "value getSkillProposal",
  "value getTaskCheckpoint",
  "value getTaskSummary",
  "value getWorkspaceConversation",
  "value ignoredScanPath",
  "value importPersistentMemory",
  "value importSarifSecurityReport",
  "value initProject",
  "value inspectProceduralMemory",
  "value inspectProject",
  "value isDeclaredPathsOnlySyncMode",
  "value listAgentSessions",
  "value listNeutronSubagentTasks",
  "value listPersistentMemoryItems",
  "value listProceduralMemorySummary",
  "value listProfiles",
  "value listSecurityFindings",
  "value listSessionSummaries",
  "value listSkillEvaluations",
  "value listSkillProposals",
  "value listTaskCheckpoints",
  "value listTaskSummaries",
  "value listWorkspaceConversations",
  "value nodeFileSystem",
  "value parseSkillProgressive",
  "value pauseTask",
  "value planFeature",
  "value planPackUpdate",
  "value planProjectAdoption",
  "value planSynchronizeGeneratedFilesWriteSet",
  "value prepareSkillMutationPlan",
  "value promoteWorkspaceConversationToProposal",
  "value proposePersistentMemory",
  "value rankProceduralMemory",
  "value rebuildPersistentMemoryIndex",
  "value recordSessionSummary",
  "value recordTaskSummary",
  "value redirectTask",
  "value renderPersistentMemoryContext",
  "value resumeTask",
  "value reviewWorkspaceProposal",
  "value rollbackSkill",
  "value runContinuousSecurityAudit",
  "value runLocalSecurityAdapters",
  "value searchPersistentMemory",
  "value spawnNeutronSubagentTask",
  "value startAgentSession",
  "value startWorkspaceConversation",
  "value summarizeProjectConformanceTrend",
  "value summarizeProjectWorkflowDurations",
  "value summarizeProjectWorkflowRepetitions",
  "value summarizeProjectWorkflowTransitionIntervals",
  "value summarizeProjectWorkflowVariants",
  "value supersedePersistentMemory",
  "value syncLocalWorkspaceState",
  "value syncProject",
  "value synchronizeDeclaredProjectPaths",
  "value synchronizeGeneratedFiles",
  "value timelineProject",
  "value updateSecurityBaseline",
  "value updateSemanticRankingConfig",
  "value updateSkillProposalState",
  "value validateContextRetrievalRequest",
  "value validateContextRetrievalResult",
  "value validateDelegationRequest",
  "value validateDelegationResult",
  "value validateNeutronSubagentTaskRecord",
  "value validatePersistentMemoryExport",
  "value validatePersistentMemoryItem",
  "value validatePersistentMemorySearchResult",
  "value validateProfileDefinition",
  "value validateSemanticRankResult",
  "value validateSemanticRankingConfig",
  "value validateSessionSummary",
  "value validateSkillCatalogMetadata",
  "value validateSkillDiscoveryResult",
  "value validateSkillEvaluationResult",
  "value validateSkillExtensionLock",
  "value validateSkillMutationPlan",
  "value validateSkillProposal",
  "value validateTaskCheckpoint",
  "value validateTaskRedirectRequest",
  "value validateTaskSummary",
  "value validateWorkspaceConversationRecord",
  "value writeSandboxCapabilityPolicy",
  "value writeSecurityPolicy",
];

type Token = { kind: number; text?: string };
type BarrelName = { local: string; exported: string; typeOnly: boolean };
type BarrelImport = { spec: string; names: BarrelName[] };
type BarrelExport = BarrelName & { from: string | null };
type BarrelSurface = {
  imports: BarrelImport[];
  explicit: BarrelExport[];
  stars: string[];
  runtime: string[];
  implementations: string[];
};

function readNames(
  tokens: Token[],
  start: number,
): { names: BarrelName[]; next: number } {
  let cursor = start;
  if (tokens[cursor]?.kind !== SyntaxKind.OpenBraceToken) {
    return { names: [], next: cursor };
  }
  cursor += 1;
  const names: BarrelName[] = [];
  while (
    tokens[cursor] &&
    tokens[cursor]?.kind !== SyntaxKind.CloseBraceToken
  ) {
    let typeOnly = false;
    if (tokens[cursor]?.kind === SyntaxKind.TypeKeyword) {
      typeOnly = true;
      cursor += 1;
    }
    if (tokens[cursor]?.kind !== SyntaxKind.Identifier) {
      cursor += 1;
      continue;
    }
    const local = tokens[cursor]?.text ?? "";
    cursor += 1;
    let exported = local;
    if (tokens[cursor]?.kind === SyntaxKind.AsKeyword) {
      cursor += 1;
      exported = tokens[cursor]?.text ?? exported;
      cursor += 1;
    }
    names.push({ local, exported, typeOnly });
    if (tokens[cursor]?.kind === SyntaxKind.CommaToken) cursor += 1;
  }
  if (tokens[cursor]?.kind === SyntaxKind.CloseBraceToken) cursor += 1;
  return { names, next: cursor };
}

function consumeSpecifier(
  tokens: Token[],
  start: number,
): { spec: string; next: number } {
  if (tokens[start]?.kind !== SyntaxKind.FromKeyword) {
    return { spec: "", next: start };
  }
  return { spec: tokens[start + 1]?.text ?? "", next: start + 2 };
}

function readImport(
  tokens: Token[],
  start: number,
  surface: BarrelSurface,
): number {
  let cursor = start + 1;
  let clauseType = false;
  if (tokens[cursor]?.kind === SyntaxKind.TypeKeyword) {
    clauseType = true;
    cursor += 1;
  }
  const read = readNames(tokens, cursor);
  const specifier = consumeSpecifier(tokens, read.next);
  const names = read.names.map((name) => ({
    ...name,
    typeOnly: clauseType || name.typeOnly,
  }));
  surface.imports.push({ spec: specifier.spec, names });
  if (names.some((name) => !name.typeOnly))
    surface.runtime.push(specifier.spec);
  return specifier.next;
}

function readExport(
  tokens: Token[],
  start: number,
  surface: BarrelSurface,
): number {
  let cursor = start + 1;
  let clauseType = false;
  if (tokens[cursor]?.kind === SyntaxKind.TypeKeyword) {
    clauseType = true;
    cursor += 1;
  }
  if (tokens[cursor]?.kind === SyntaxKind.AsteriskToken) {
    const specifier = consumeSpecifier(tokens, cursor + 1);
    surface.stars.push(specifier.spec);
    if (!clauseType) surface.runtime.push(specifier.spec);
    return specifier.next;
  }
  if (tokens[cursor]?.kind !== SyntaxKind.OpenBraceToken) {
    surface.implementations.push(
      tokens[cursor]?.text ?? String(tokens[cursor]?.kind),
    );
    return cursor + 1;
  }
  const read = readNames(tokens, cursor);
  let from: string | null = null;
  cursor = read.next;
  if (tokens[cursor]?.kind === SyntaxKind.FromKeyword) {
    const specifier = consumeSpecifier(tokens, cursor);
    from = specifier.spec;
    cursor = specifier.next;
  }
  const names = read.names.map((name) => ({
    ...name,
    typeOnly: clauseType || name.typeOnly,
  }));
  for (const name of names) surface.explicit.push({ ...name, from });
  if (from && names.some((name) => !name.typeOnly)) surface.runtime.push(from);
  return cursor;
}

function readBarrelSurface(source: string): BarrelSurface {
  const tokens = scannedTokens(source, indexPath) as Token[];
  const surface: BarrelSurface = {
    imports: [],
    explicit: [],
    stars: [],
    runtime: [],
    implementations: [],
  };
  let cursor = 0;
  while (cursor < tokens.length) {
    const kind = tokens[cursor]?.kind;
    if (
      kind === SyntaxKind.ImportKeyword &&
      tokens[cursor + 1]?.kind !== SyntaxKind.OpenParenToken
    ) {
      cursor = readImport(tokens, cursor, surface);
      continue;
    }
    if (kind === SyntaxKind.ExportKeyword) {
      cursor = readExport(tokens, cursor, surface);
      continue;
    }
    if (kind !== SyntaxKind.SemicolonToken) {
      surface.implementations.push(String(kind));
    }
    cursor += 1;
  }
  return surface;
}

function classifiedNames(surface: BarrelSurface): string[] {
  return surface.explicit
    .map((name) => `${name.typeOnly ? "type" : "value"} ${name.exported}`)
    .toSorted();
}

function valueBindings(surface: BarrelSurface): {
  exported: string;
  local: string;
  spec: string;
}[] {
  const imported = new Map<string, string>();
  for (const entry of surface.imports) {
    for (const name of entry.names) {
      if (!name.typeOnly) imported.set(name.local, entry.spec);
    }
  }
  return surface.explicit.flatMap((name) => {
    if (name.typeOnly) return [];
    const spec = name.from ?? imported.get(name.local);
    if (!spec) throw new Error(`unbound value export ${name.exported}`);
    return [{ exported: name.exported, local: name.local, spec }];
  });
}

function applicationSources(): Record<string, string> {
  const sources: Record<string, string> = {};
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".d.ts")) {
        sources[path.split(sep).join("/")] = readFileSync(path, "utf8");
      }
    }
  };
  walk(sourceRoot);
  return sources;
}

const owners = new Map<string, Record<string, unknown>>();
const repositoryRoot = fileURLToPath(new URL("..", import.meta.url));

function ownerModuleUrl(spec: string): string {
  if (!spec.startsWith(".")) return spec;
  const relative = spec.slice(2).replace(/\.js$/, ".ts");
  return pathToFileURL(join(repositoryRoot, sourceRoot, relative)).href;
}

async function loadOwner(spec: string): Promise<Record<string, unknown>> {
  const cached = owners.get(spec);
  if (cached) return cached;
  const imported = (await import(ownerModuleUrl(spec))) as Record<
    string,
    unknown
  >;
  owners.set(spec, imported);
  return imported;
}

describe("application barrel export surface", () => {
  it("locks names, stars, runtime order, and the barrel shape", () => {
    const source = readFileSync(indexPath, "utf8");
    const surface = readBarrelSurface(source);
    expect(source).toContain(
      "Private project-operation layer. It must remain independent of CLI/process code.",
    );
    expect(surface.imports).toHaveLength(importDeclarationCount);
    expect(surface.implementations).toEqual([]);
    expect(surface.explicit).toHaveLength(258);
    expect(classifiedNames(surface)).toEqual(explicitExportNames);
    expect(surface.stars).toEqual(starSpecifiers);
    expect(surface.runtime).toEqual(runtimeModuleRequests);
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );

    const packageJson = JSON.parse(
      readFileSync("packages/application/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(Object.keys(packageJson.exports)).toEqual(packageExports);

    expect(applicationCycles(false)).toEqual([neutronCycle]);
    expect(applicationCycles(true)).toEqual([neutronCycle]);
    const report = collectDependencyReport(applicationSources());
    expect(report.layerViolations).toEqual([]);
    expect(
      report.cycles
        .filter((cycle: { root: string }) => cycle.root === sourceRoot)
        .map((cycle: { files: string[] }) => cycle.files),
    ).toEqual([neutronCycle]);
    expect(neutronCycle).not.toContain("index.ts");
  });

  it("keeps each explicit value export identical to its owner", async () => {
    const surface = readBarrelSurface(readFileSync(indexPath, "utf8"));
    const bindings = valueBindings(surface);
    expect(bindings).toHaveLength(140);
    const barrel = application as Record<string, unknown>;
    for (const binding of bindings) {
      const owner = await loadOwner(binding.spec);
      expect(binding.exported in owner).toBe(true);
      expect(barrel[binding.exported]).toBe(owner[binding.local]);
    }
  });
});
