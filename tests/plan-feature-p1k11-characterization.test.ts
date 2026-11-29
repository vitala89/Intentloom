import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  ArtifactValidationInput,
  ArtifactValidationResult,
  ArtifactValidator,
} from "@intentloom/validator";
import {
  ArtifactValidationFailure,
  planFeature,
} from "../packages/application/src/index.js";
import { ArtifactValidationFailure as OwnerFailure } from "../packages/application/src/artifact-validation-failure.js";
import { nodeFileSystem } from "../packages/application/src/host-file-system.js";

const filesystemOperations = vi.hoisted(() => [] as string[]);

vi.mock("node:fs/promises", async () => {
  const actual =
    await vi.importActual<typeof import("node:fs/promises")>(
      "node:fs/promises",
    );

  function track<T extends (...args: never[]) => unknown>(
    name: string,
    operation: T,
  ): T {
    return ((...args: never[]) => {
      filesystemOperations.push(name);
      return operation(...args);
    }) as T;
  }

  return {
    ...actual,
    lstat: track("lstat", actual.lstat),
    mkdir: track("mkdir", actual.mkdir),
    readFile: track("readFile", actual.readFile),
    readdir: track("readdir", actual.readdir),
    realpath: track("realpath", actual.realpath),
    rm: track("rm", actual.rm),
    stat: track("stat", actual.stat),
    writeFile: track("writeFile", actual.writeFile),
  };
});

const featureBriefKeys = [
  "schemaVersion",
  "id",
  "title",
  "status",
  "priority",
  "effort",
  "risk",
  "impact",
  "ownerMode",
  "problem",
  "userValue",
  "goal",
  "scope",
  "outOfScope",
  "acceptanceCriteria",
  "architectureBoundaries",
  "reuseCandidates",
  "contextPack",
  "allowedFiles",
  "forbiddenFiles",
  "edgeCases",
  "verification",
  "liveVerification",
  "technicalDebtDecision",
  "stopCondition",
] as const;

const contextPackKeys = [
  "schemaVersion",
  "taskId",
  "mustRead",
  "readIfNeeded",
  "excluded",
  "forbiddenToChange",
  "relevantSourceAreas",
  "contextMode",
  "expansionReasons",
  "fileBudget",
] as const;

function featureBrief(taskId: string) {
  return {
    schemaVersion: "1",
    id: taskId,
    title: taskId,
    status: "draft",
    priority: "medium",
    effort: "m",
    risk: "medium",
    impact: "To be assessed",
    ownerMode: "unassigned",
    problem: "To be defined",
    userValue: "To be defined",
    goal: "Create an approved bounded implementation brief",
    scope: [],
    outOfScope: [],
    acceptanceCriteria: [
      "Acceptance criteria must be completed before approval",
    ],
    architectureBoundaries: [],
    reuseCandidates: [],
    contextPack: `plans/${taskId}-context.json`,
    allowedFiles: [],
    forbiddenFiles: [],
    edgeCases: [],
    verification: ["Define proportionate verification before implementation"],
    liveVerification: false,
    technicalDebtDecision: "none",
    stopCondition: "Stop before implementation until the brief is approved",
  };
}

function contextPack(taskId: string) {
  return {
    schemaVersion: "1",
    taskId,
    mustRead: [],
    readIfNeeded: [],
    excluded: [],
    forbiddenToChange: [],
    relevantSourceAreas: [],
    contextMode: "minimal",
    expansionReasons: [],
    fileBudget: 20,
  };
}

function plannedDocument(taskId: string): string {
  return JSON.stringify(
    { featureBrief: featureBrief(taskId), contextPack: contextPack(taskId) },
    null,
    2,
  );
}

function validationResult(
  status: "valid" | "invalid",
  artifactType: "feature-brief" | "context-pack",
  warnings: ArtifactValidationResult["warnings"] = [],
): ArtifactValidationResult {
  return {
    status,
    artifactType,
    schemaId: `urn:aif:schema:${artifactType}:1`,
    schemaVersion: "1",
    documentPath:
      artifactType === "feature-brief"
        ? "plans/task-1.json"
        : "plans/task-1-context.json",
    structuralErrors:
      status === "invalid"
        ? [
            {
              code: "schema-invalid-type",
              message: artifactType,
              fieldPath: "/",
            },
          ]
        : [],
    semanticErrors: [],
    warnings,
  };
}

function recordingValidator(
  respond: (index: number) => ArtifactValidationResult,
): ArtifactValidator & { readonly calls: ArtifactValidationInput[] } {
  const calls: ArtifactValidationInput[] = [];
  return {
    calls,
    validate(input) {
      calls.push(input);
      return respond(calls.length - 1);
    },
  };
}

function expectCapturedArguments(
  calls: readonly ArtifactValidationInput[],
  taskId: string,
): void {
  expect(calls).toHaveLength(2);
  expect(Object.keys(calls[0] ?? {})).toEqual([
    "artifactType",
    "documentPath",
    "format",
    "source",
  ]);
  expect(Object.keys(calls[1] ?? {})).toEqual([
    "artifactType",
    "documentPath",
    "format",
    "source",
  ]);
  expect(calls[0]).toStrictEqual({
    artifactType: "feature-brief",
    documentPath: `plans/${taskId}.json`,
    format: "json",
    source: JSON.stringify(featureBrief(taskId)),
  });
  expect(calls[1]).toStrictEqual({
    artifactType: "context-pack",
    documentPath: `plans/${taskId}-context.json`,
    format: "json",
    source: JSON.stringify(contextPack(taskId)),
  });
  for (const call of calls) {
    expect(Object.hasOwn(call, "skillPolicy")).toBe(false);
    expect(Object.hasOwn(call, "semanticContext")).toBe(false);
  }
}

const filesystemMethods = [
  "exists",
  "read",
  "write",
  "mkdir",
  "remove",
  "list",
  "realpath",
  "isSymbolicLink",
] as const;

describe("P1K.11 planFeature characterization", () => {
  beforeEach(() => {
    filesystemOperations.length = 0;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the deterministic task-1 document from independent fields", async () => {
    const filesystem = filesystemMethods.map((name) =>
      vi.spyOn(nodeFileSystem, name),
    );
    const first = planFeature("task-1");
    expect(first).toBeInstanceOf(Promise);
    const text = await first;
    const again = await planFeature("task-1");
    const brief = featureBrief("task-1");
    const pack = contextPack("task-1");

    expect(typeof text).toBe("string");
    expect(text).toBe(plannedDocument("task-1"));
    expect(again).toBe(text);
    expect(text).toHaveLength(1210);
    expect(text.endsWith("\n")).toBe(false);
    expect(filesystemOperations).toEqual([]);
    for (const operation of filesystem)
      expect(operation).not.toHaveBeenCalled();

    const parsed: unknown = JSON.parse(text);
    expect(parsed).toStrictEqual({ featureBrief: brief, contextPack: pack });
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("featureBrief" in parsed) ||
      !("contextPack" in parsed)
    ) {
      throw new Error("planned document is not the two-key object");
    }
    expect(Object.keys(parsed)).toEqual(["featureBrief", "contextPack"]);
    expect(Object.keys(parsed.featureBrief as object)).toEqual([
      ...featureBriefKeys,
    ]);
    expect(Object.keys(parsed.contextPack as object)).toEqual([
      ...contextPackKeys,
    ]);
  });

  it("copies whitespace and unusual identifiers without normalization", async () => {
    const samples = [
      " ",
      "\t",
      "\n",
      "0",
      "a/b",
      "../x",
      'say "hi"',
      "  spaced  ",
    ];
    for (const taskId of samples) {
      const text = await planFeature(taskId);
      expect(text).toBe(plannedDocument(taskId));
      const parsed = JSON.parse(text) as {
        featureBrief: { id: string; title: string; contextPack: string };
        contextPack: { taskId: string };
      };
      expect(parsed.featureBrief.id).toBe(taskId);
      expect(parsed.featureBrief.title).toBe(taskId);
      expect(parsed.featureBrief.contextPack).toBe(
        `plans/${taskId}-context.json`,
      );
      expect(parsed.contextPack.taskId).toBe(taskId);
    }
  });

  it("rejects an empty task identifier before validation", async () => {
    const validator = recordingValidator(() =>
      validationResult("valid", "feature-brief"),
    );
    const error: unknown = await planFeature("", validator).then(
      () => {
        throw new Error("empty task identifier was accepted");
      },
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(ArtifactValidationFailure);
    expect(error).toMatchObject({ message: "task identifier is required" });
    expect(validator.calls).toEqual([]);
  });

  it("validates the feature brief and then the context pack", async () => {
    const validator = recordingValidator((index) =>
      validationResult(
        "valid",
        index === 0 ? "feature-brief" : "context-pack",
        [
          {
            code: "schema-invalid-type",
            message: "warning stays accepted",
            fieldPath: "/impact",
          },
        ],
      ),
    );
    await expect(planFeature("task-1", validator)).resolves.toBe(
      plannedDocument("task-1"),
    );
    expectCapturedArguments(validator.calls, "task-1");
    expect(validator.calls[0]?.source).not.toContain("\n");
    expect(validator.calls[1]?.source).not.toContain("\n");
  });

  it.each([
    ["first", "invalid", "valid"],
    ["second", "valid", "invalid"],
    ["both", "invalid", "invalid"],
  ] as const)(
    "keeps original %s invalid results on ArtifactValidationFailure",
    async (_label, firstStatus, secondStatus) => {
      const first = validationResult(firstStatus, "feature-brief");
      const second = validationResult(secondStatus, "context-pack");
      expect(first).not.toBe(second);
      const validator = recordingValidator((index) =>
        index === 0 ? first : second,
      );
      const error: unknown = await planFeature("task-1", validator).then(
        () => {
          throw new Error("invalid validation was accepted");
        },
        (caught: unknown) => caught,
      );
      expect(ArtifactValidationFailure).toBe(OwnerFailure);
      expect(error).toBeInstanceOf(ArtifactValidationFailure);
      expect(error).toBeInstanceOf(OwnerFailure);
      expect(error).toMatchObject({
        message: "project artifact validation failed",
      });
      if (!(error instanceof ArtifactValidationFailure)) {
        throw new Error("rejection is not ArtifactValidationFailure");
      }
      const invalid = [first, second].filter(
        (result) => result.status === "invalid",
      );
      expect(error.results).toEqual(invalid);
      invalid.forEach((result, index) => {
        expect(error.results[index]).toBe(result);
      });
      expect(validator.calls).toHaveLength(2);
    },
  );

  it("propagates the original exception and skips the second call", async () => {
    const failure = new Error("feature-brief validator failed");
    let calls = 0;
    const validator: ArtifactValidator = {
      validate() {
        calls += 1;
        throw failure;
      },
    };
    await expect(planFeature("task-1", validator)).rejects.toBe(failure);
    expect(calls).toBe(1);
  });

  it("propagates a second-call exception after exactly two calls", async () => {
    const failure = new TypeError("context-pack validator failed");
    let calls = 0;
    const validator: ArtifactValidator = {
      validate() {
        calls += 1;
        if (calls === 1) return validationResult("valid", "feature-brief");
        throw failure;
      },
    };
    await expect(planFeature("task-1", validator)).rejects.toBe(failure);
    expect(calls).toBe(2);
  });

  it("prefers a second-call throw over an earlier invalid result", async () => {
    const failure = new RangeError("context-pack validator failed");
    const invalid = validationResult("invalid", "feature-brief");
    let calls = 0;
    const validator: ArtifactValidator = {
      validate() {
        calls += 1;
        if (calls === 1) return invalid;
        throw failure;
      },
    };
    const error: unknown = await planFeature("task-1", validator).then(
      () => {
        throw new Error("second-call throw was swallowed");
      },
      (caught: unknown) => caught,
    );
    expect(error).toBe(failure);
    expect(error).not.toBeInstanceOf(ArtifactValidationFailure);
    expect(calls).toBe(2);
  });
});
