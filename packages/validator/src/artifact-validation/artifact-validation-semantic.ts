import type {
  ArtifactType,
  ArtifactValidationInput,
  ArtifactValidationIssue,
  ArtifactValidatorPolicy,
} from "./artifact-validation-contracts.js";
import { issue } from "./artifact-validation-issue.js";
import { skillParts } from "./artifact-validation-parse.js";
import { findMarkdownLinkTargets } from "./markdown-links.js";

export function validateAifConfigSemantics(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  policy: ArtifactValidatorPolicy,
  semanticErrors: ArtifactValidationIssue[],
): void {
  if (input.artifactType !== "aif-config") return;
  const selectedAdapters = document.adapters as string[];
  const selectedWorkflows = (document.workflows as string[] | undefined) ?? [];
  if (
    policy.knownProfiles &&
    !policy.knownProfiles.includes(document.profile as string)
  )
    semanticErrors.push(
      issue(
        "profile-unsupported",
        "selected project profile is not available",
        "/profile",
      ),
    );
  if (
    policy.supportedAdapters &&
    selectedAdapters.some(
      (adapter) => !policy.supportedAdapters!.includes(adapter),
    )
  )
    semanticErrors.push(
      issue(
        "adapter-capability-unsupported",
        "selected adapter is not supported by this runtime",
        "/adapters",
      ),
    );
  if (
    policy.knownWorkflows &&
    selectedWorkflows.some(
      (workflow) => !policy.knownWorkflows!.includes(workflow),
    )
  )
    semanticErrors.push(
      issue(
        "workflow-unsupported",
        "enabled workflow is not available",
        "/workflows",
      ),
    );
}

export function validateMetadataDestinationSemantics(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  semanticErrors: ArtifactValidationIssue[],
): void {
  if (
    input.artifactType !== "manifest-lock" &&
    input.artifactType !== "source-map"
  )
    return;
  const records = document[
    input.artifactType === "manifest-lock" ? "generated" : "files"
  ] as readonly Record<string, unknown>[];
  const destinations = new Set<string>();
  for (const record of records) {
    const path = String(record.path);
    const key = path.normalize("NFC").toLowerCase();
    if (destinations.has(key)) {
      semanticErrors.push(
        issue(
          "metadata-duplicate-destination",
          "metadata destinations must be unique after normalization",
        ),
      );
      break;
    }
    destinations.add(key);
  }
}

export function validateManifestDuplicateSemantics(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  semanticErrors: ArtifactValidationIssue[],
): void {
  if (input.artifactType !== "manifest-lock") return;
  for (const [field, code] of [
    ["adapters", "manifest-duplicate-adapter"],
    ["sourceHashes", "manifest-duplicate-source"],
  ] as const) {
    const identifiers = new Set<string>();
    for (const entry of document[field] as { id: string }[]) {
      if (identifiers.has(entry.id)) {
        semanticErrors.push(
          issue(code, `${field} identifiers must be unique`, `/${field}`),
        );
        break;
      }
      identifiers.add(entry.id);
    }
  }
}

export function validateContextPackSemantics(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  semanticErrors: ArtifactValidationIssue[],
): void {
  if (input.artifactType !== "context-pack") return;
  const mustRead = new Set(
    Array.isArray(document.mustRead) ? document.mustRead : [],
  );
  const overlap = (
    Array.isArray(document.excluded) ? document.excluded : []
  ).filter((path) => mustRead.has(path));
  if (overlap.length > 0)
    semanticErrors.push(
      issue(
        "context-path-set-overlap",
        "a path cannot be both required and excluded",
        "/excluded",
      ),
    );
}

export function validateLifecycleTransitionSemantics(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  semanticErrors: ArtifactValidationIssue[],
): void {
  const previous = input.semanticContext?.previousDocument;
  const transitionRules: Partial<
    Record<
      ArtifactType,
      {
        field: string;
        allowed: Readonly<Record<string, readonly string[]>>;
      }
    >
  > = {
    "feature-brief": {
      field: "status",
      allowed: {
        draft: ["approved", "cancelled"],
        approved: ["in-progress", "cancelled"],
        "in-progress": ["blocked", "done", "cancelled"],
        blocked: ["in-progress", "cancelled"],
        done: [],
        cancelled: [],
      },
    },
    "change-request": {
      field: "decision",
      allowed: {
        pending: ["accepted", "deferred", "rejected"],
        accepted: [],
        deferred: ["pending"],
        rejected: [],
      },
    },
    "technical-debt": {
      field: "status",
      allowed: {
        accepted: ["active", "rejected"],
        active: ["scheduled", "resolved"],
        scheduled: ["active", "resolved"],
        resolved: [],
        rejected: [],
      },
    },
  };
  const transition = transitionRules[input.artifactType];
  if (previous && transition) {
    const before = previous[transition.field];
    const after = document[transition.field];
    if (
      typeof before === "string" &&
      typeof after === "string" &&
      before !== after &&
      !transition.allowed[before]?.includes(after)
    )
      semanticErrors.push(
        issue(
          "lifecycle-transition-invalid",
          "artifact lifecycle transition is not allowed",
          `/${transition.field}`,
        ),
      );
  }
}

export function validateFeatureBriefReferenceSemantics(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  semanticErrors: ArtifactValidationIssue[],
): void {
  if (input.artifactType !== "feature-brief") return;
  const reference = document.contextPack;
  if (
    input.semanticContext?.knownDocumentPaths &&
    !input.semanticContext.knownDocumentPaths.includes(reference as string)
  )
    semanticErrors.push(
      issue(
        "feature-reference-missing",
        "referenced context pack is not available",
        "/contextPack",
      ),
    );
}

export function validateRelatedFeatureSemantics(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  semanticErrors: ArtifactValidationIssue[],
): void {
  if (
    input.artifactType !== "change-request" &&
    input.artifactType !== "technical-debt"
  )
    return;
  const reference = document.relatedFeature;
  if (
    input.semanticContext?.knownFeatureIds &&
    !input.semanticContext.knownFeatureIds.includes(reference as string)
  )
    semanticErrors.push(
      issue(
        "feature-reference-missing",
        "related feature is not available",
        "/relatedFeature",
      ),
    );
}

export function validateRelatedFilesSemantics(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  semanticErrors: ArtifactValidationIssue[],
): void {
  if (input.artifactType !== "technical-debt") return;
  const paths = document.relatedFiles as string[];
  if (
    input.semanticContext?.knownProjectPaths &&
    paths.some(
      (path) => !input.semanticContext!.knownProjectPaths!.includes(path),
    )
  )
    semanticErrors.push(
      issue(
        "related-file-missing",
        "related file is not available in the project",
        "/relatedFiles",
      ),
    );
}

export function validateAgentSkillSemantics(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  semanticErrors: ArtifactValidationIssue[],
): void {
  if (input.artifactType !== "agent-skill") return;
  const { body } = skillParts(input.source.replace(/^\uFEFF/u, ""));
  const declaredName = document.name;
  const parts = input.documentPath.replaceAll("\\", "/").split("/");
  const parentName = parts.at(-2);
  if (typeof declaredName === "string" && parentName !== declaredName)
    semanticErrors.push(
      issue(
        "skill-directory-name-mismatch",
        "skill name must match its parent directory",
        "/name",
      ),
    );
  if (input.skillPolicy === "aif-catalog") {
    const requiredSections = [
      ["skill-trigger-required", /^## Trigger\s*$/mu],
      ["skill-inputs-required", /^## Inputs\s*$/mu],
      ["skill-outputs-required", /^## (?:Exact outputs|Outputs)\s*$/mu],
      ["skill-stop-condition-required", /^## Stop conditions?\s*$/mu],
    ] as const;
    for (const [code, pattern] of requiredSections)
      if (!pattern.test(body))
        semanticErrors.push(
          issue(code, "required Intentloom policy section is missing"),
        );
    if (!/Do not trigger/iu.test(body))
      semanticErrors.push(
        issue(
          "skill-non-trigger-required",
          "Intentloom skills require an explicit non-trigger condition",
        ),
      );
  }
  const references: string[] = [
    ...findMarkdownLinkTargets(body),
    ...Array.from(
      body.matchAll(
        /(?:^|\s)((?:references|scripts|assets|\.\.?\/)\/??[^\s)]+)/gmu,
      ),
      (match) => match[1]!,
    ),
  ];
  for (const rawTarget of references) {
    const rawPath = rawTarget.replace(/^<|>$/gu, "");
    if (/^(?:https?|mailto):/iu.test(rawPath) || rawPath.startsWith("#"))
      continue;
    let path = rawPath;
    try {
      path = decodeURIComponent(rawPath).split(/[?#]/u, 1)[0]!;
    } catch {
      /* malformed escapes are rejected as unsafe local references */
    }
    if (
      path.startsWith("/") ||
      path.includes("\\") ||
      /^[A-Za-z]:/u.test(path) ||
      /^[A-Za-z][A-Za-z0-9+.-]*:/u.test(path) ||
      path.split("/").some((part) => part === "..")
    )
      semanticErrors.push(
        issue(
          "skill-reference-escape",
          "skill reference must remain inside the skill directory",
        ),
      );
  }
}

export function collectArtifactSemanticErrors(
  input: ArtifactValidationInput,
  document: Record<string, unknown>,
  policy: ArtifactValidatorPolicy,
): ArtifactValidationIssue[] {
  const semanticErrors: ArtifactValidationIssue[] = [];
  validateAifConfigSemantics(input, document, policy, semanticErrors);
  validateMetadataDestinationSemantics(input, document, semanticErrors);
  validateManifestDuplicateSemantics(input, document, semanticErrors);
  validateContextPackSemantics(input, document, semanticErrors);
  validateLifecycleTransitionSemantics(input, document, semanticErrors);
  validateFeatureBriefReferenceSemantics(input, document, semanticErrors);
  validateRelatedFeatureSemantics(input, document, semanticErrors);
  validateRelatedFilesSemantics(input, document, semanticErrors);
  validateAgentSkillSemantics(input, document, semanticErrors);
  return semanticErrors;
}
