import { mkdtemp, mkdir, readdir, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { checksum } from "@intentloom/core";
import {
  OPERATION_KINDS,
  planGovernanceAdoption,
  type AcceptedException,
  type AdoptionOperation,
  type AdoptionOperationKind,
  type AdoptionPlan,
  type ValidationRequirement,
} from "@intentloom/core/adoption";
import {
  planPackUpdate,
  type FileSystem,
  type PlanPackUpdateOptions,
} from "@intentloom/application";
import {
  ownershipClassForPath,
  roleCandidatesForPath,
} from "../packages/application/src/project-adoption/governance-adoption-artifacts.ts";
import type { PlanProjectAdoptionOptions } from "../packages/application/src/project-adoption/governance-adoption-contracts.ts";

/**
 * Stage A keeps mocked delegation and real planner integration in one file.
 * vi.doMock loads a fresh graph for the mock group. The static planPackUpdate
 * binding below stays the real barrel export, so the integration group does
 * not observe that mock. A second file is not required.
 *
 * The delegate builds its symlink Error internally. No current seam exposes
 * that object before it propagates, and this file does not add a production
 * hook. That case asserts Error class and message. Injected filesystem
 * rejections use rejects.toBe.
 *
 * Linux permits the real symlink fixture for the wrapper rejection. The
 * delegate-only rejection stays a sequenced isSymbolicLink double: both
 * checks see the same resolved root, so one real symlink cannot pass the
 * first check and fail the second.
 *
 * Expectations use node:path resolve. On Windows, resolve("/project") is
 * drive-qualified, so the delegated root is not the POSIX string "/project".
 */

const plannerModule =
  "../packages/application/src/project-adoption/governance-adoption-plan.ts";
const wrapperMessage =
  "pack update planning requires a non-symbolic explicit project root";
const delegateMessage =
  "adoption planning requires a non-symbolic explicit project root";
const suppliedRoot = "/project";
const resolvedRoot = resolve(suppliedRoot);
const forbiddenDelegationKeys = [
  "targetPackVersion",
  "projectId",
  "packId",
  "packVersion",
] as const;

const delegationCalls: {
  options: PlanProjectAdoptionOptions;
  fs: FileSystem;
}[] = [];
let delegatedBasePlan: AdoptionPlan;
const scratch: string[] = [];

afterEach(async () => {
  vi.doUnmock(plannerModule);
  vi.resetModules();
  delegationCalls.length = 0;
  await Promise.all(
    scratch.splice(0).map((path) => rm(path, { recursive: true, force: true })),
  );
});

function recordingFs(handlers: {
  isSymbolicLink?: (path: string) => Promise<boolean>;
  list?: (path: string) => Promise<string[]>;
  read?: (path: string) => Promise<string>;
}): FileSystem & { readonly sequence: string[] } {
  const sequence: string[] = [];
  return {
    sequence,
    async exists() {
      return false;
    },
    async read(path) {
      sequence.push(`read:${path}`);
      if (!handlers.read) throw new Error(`unexpected read ${path}`);
      return handlers.read(path);
    },
    async write(path) {
      sequence.push(`write:${path}`);
    },
    async mkdir(path) {
      sequence.push(`mkdir:${path}`);
    },
    async remove(path) {
      sequence.push(`remove:${path}`);
    },
    async list(path) {
      sequence.push(`list:${path}`);
      return handlers.list?.(path) ?? [];
    },
    async realpath(path) {
      return path;
    },
    async isSymbolicLink(path) {
      sequence.push(`symlink:${path}`);
      return handlers.isSymbolicLink?.(path) ?? false;
    },
  };
}

function mutationCount(sequence: readonly string[]): number {
  return sequence.filter((entry) => /^(?:write|mkdir|remove):/u.test(entry))
    .length;
}

function operation(kind: AdoptionOperationKind): AdoptionOperation {
  return {
    id: `op-${kind}`,
    kind,
    reason: `reason-${kind}`,
    evidence: [`evidence-${kind}`],
    risk: "low",
    approval: "manual-only",
    preview: `preview-${kind}`,
    rollback: `rollback-${kind}`,
    validationIds: [],
  };
}

function basePlan(packVersion: string): AdoptionPlan {
  const evidence = ["fixture-evidence"];
  return {
    schemaVersion: 1,
    planId: `plan-${packVersion || "empty"}`,
    projectId: "project-fixture",
    packId: "pack-fixture",
    packVersion,
    repositoryHash: `hash-${packVersion || "empty"}`,
    mappings: [
      {
        role: "agent-entrypoint",
        path: "AGENT_START_HERE.md",
        ownership: "project-owned",
        evidence,
      },
    ],
    findings: [
      {
        id: "finding-1",
        code: "fixture",
        status: "verified",
        summary: "fixture finding",
        paths: ["AGENT_START_HERE.md"],
        evidence,
      },
    ],
    operations: OPERATION_KINDS.map(operation),
    validations: [
      {
        id: "validation-1",
        command: "pnpm test",
        category: "test",
        required: true,
      },
    ],
    exceptions: [
      {
        id: "exception-1",
        findingCode: "fixture",
        decision: "accepted",
        reason: "fixture exception",
        evidenceHash: "abc",
      },
    ],
    automaticApplyAllowed: false,
  };
}

async function loadMockedPlanPackUpdate(): Promise<{
  planPackUpdate: typeof planPackUpdate;
  nodeFileSystem: FileSystem;
}> {
  vi.resetModules();
  vi.doMock(plannerModule, async () => {
    const actual =
      await vi.importActual<
        typeof import("../packages/application/src/project-adoption/governance-adoption-plan.ts")
      >(plannerModule);
    return {
      ...actual,
      planProjectAdoption: async (
        options: PlanProjectAdoptionOptions,
        fs: FileSystem,
      ) => {
        delegationCalls.push({ options, fs });
        return delegatedBasePlan;
      },
    };
  });
  const application = await import("@intentloom/application");
  return {
    planPackUpdate: application.planPackUpdate,
    nodeFileSystem: application.nodeFileSystem,
  };
}

function expectDelegatedOptions(
  options: PlanProjectAdoptionOptions,
  expected: PlanProjectAdoptionOptions,
): void {
  expect(options).toStrictEqual(expected);
  expect(Object.keys(options)).toEqual(Object.keys(expected));
  for (const key of forbiddenDelegationKeys) {
    expect(Object.hasOwn(options, key)).toBe(false);
  }
  expect(options.validations).toBe(expected.validations);
  expect(options.exceptions).toBe(expected.exceptions);
}

function expectVersionResult(
  result: AdoptionPlan,
  base: AdoptionPlan,
  target: string,
  before: string,
): void {
  const samePlan = base.packVersion === target;
  expect(base.operations.map((item) => item.kind)).toEqual([
    ...OPERATION_KINDS,
  ]);
  expect(JSON.stringify(base)).toBe(before);
  expect(Object.is(result, base)).toBe(samePlan);
  expect(Object.is(result.operations, base.operations)).toBe(samePlan);
  expect(result.operations).toHaveLength(base.operations.length);
  base.operations.forEach((item, index) => {
    expect(result.operations[index]).toBe(item);
  });
  expect(result.packVersion).toBe(target);
  expect(result.planId).toBe(base.planId);
  expect(result.repositoryHash).toBe(base.repositoryHash);
  expect(result.schemaVersion).toBe(base.schemaVersion);
  expect(result.projectId).toBe(base.projectId);
  expect(result.packId).toBe(base.packId);
  expect(result.mappings).toBe(base.mappings);
  expect(result.findings).toBe(base.findings);
  expect(result.validations).toBe(base.validations);
  expect(result.exceptions).toBe(base.exceptions);
  expect(result.automaticApplyAllowed).toBe(base.automaticApplyAllowed);
}

describe("P1K.12 planPackUpdate module-mocked delegation", () => {
  it("resolves relative and absolute roots and delegates once", async () => {
    const loaded = await loadMockedPlanPackUpdate();
    delegatedBasePlan = basePlan("1.1.0");
    const relativeRoot = "rel/../pack-root";
    const absoluteRoot = resolve(relativeRoot);
    const fs = recordingFs({});
    await loaded.planPackUpdate({ root: relativeRoot }, fs);
    await loaded.planPackUpdate({ root: absoluteRoot }, fs);
    expect(delegationCalls).toHaveLength(2);
    expect(fs.sequence).toEqual([
      `symlink:${absoluteRoot}`,
      `symlink:${absoluteRoot}`,
    ]);
    expectDelegatedOptions(delegationCalls[0]!.options, { root: absoluteRoot });
    expectDelegatedOptions(delegationCalls[1]!.options, { root: absoluteRoot });
    expect(delegationCalls[0]!.fs).toBe(fs);
    expect(delegationCalls[1]!.fs).toBe(fs);
    expect(mutationCount(fs.sequence)).toBe(0);
  });

  it("omits explicit undefined optionals and never forwards pack selectors", async () => {
    const loaded = await loadMockedPlanPackUpdate();
    delegatedBasePlan = basePlan("1.1.0");
    const fs = recordingFs({});
    const options = {
      root: suppliedRoot,
      validations: undefined,
      exceptions: undefined,
      targetPackVersion: undefined,
    } as PlanPackUpdateOptions;
    await loaded.planPackUpdate(options, fs);
    expect(delegationCalls).toHaveLength(1);
    expectDelegatedOptions(delegationCalls[0]!.options, { root: resolvedRoot });
    expect(mutationCount(fs.sequence)).toBe(0);
  });

  it.each([
    {
      name: "validations only",
      validations: [
        {
          id: "validation-forwarded",
          command: "pnpm test",
          category: "test" as const,
          required: true,
        },
      ] satisfies ValidationRequirement[],
      exceptions: undefined,
    },
    {
      name: "exceptions only",
      validations: undefined,
      exceptions: [
        {
          id: "exception-forwarded",
          findingCode: "fixture",
          decision: "deferred" as const,
          reason: "keep",
          evidenceHash: "hash",
        },
      ] satisfies AcceptedException[],
    },
  ])("forwards $name by reference and omits the other key", async (row) => {
    const loaded = await loadMockedPlanPackUpdate();
    delegatedBasePlan = basePlan("1.1.0");
    const fs = recordingFs({});
    await loaded.planPackUpdate(
      {
        root: suppliedRoot,
        ...(row.validations !== undefined
          ? { validations: row.validations }
          : {}),
        ...(row.exceptions !== undefined ? { exceptions: row.exceptions } : {}),
      },
      fs,
    );
    const expected: PlanProjectAdoptionOptions = { root: resolvedRoot };
    if (row.validations !== undefined) expected.validations = row.validations;
    if (row.exceptions !== undefined) expected.exceptions = row.exceptions;
    expect(delegationCalls).toHaveLength(1);
    expectDelegatedOptions(delegationCalls[0]!.options, expected);
    expect(mutationCount(fs.sequence)).toBe(0);
  });

  it("forwards both arrays by reference", async () => {
    const loaded = await loadMockedPlanPackUpdate();
    delegatedBasePlan = basePlan("1.1.0");
    const validations: ValidationRequirement[] = [];
    const exceptions: AcceptedException[] = [];
    const fs = recordingFs({});
    await loaded.planPackUpdate(
      {
        root: suppliedRoot,
        validations,
        exceptions,
        targetPackVersion: "9.9.9",
      },
      fs,
    );
    expect(delegationCalls).toHaveLength(1);
    expectDelegatedOptions(delegationCalls[0]!.options, {
      root: resolvedRoot,
      validations,
      exceptions,
    });
    expect(delegationCalls[0]!.fs).toBe(fs);
    expect(delegationCalls[0]!.fs).not.toBe(loaded.nodeFileSystem);
    expect(mutationCount(fs.sequence)).toBe(0);
  });

  it("rejects a symlink before delegation with the wrapper message", async () => {
    const loaded = await loadMockedPlanPackUpdate();
    delegatedBasePlan = basePlan("1.0.0");
    const fs = recordingFs({ isSymbolicLink: async () => true });
    const error = await loaded
      .planPackUpdate({ root: "linked" }, fs)
      .then(() => {
        throw new Error("planPackUpdate fulfilled");
      })
      .catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe(wrapperMessage);
    expect(delegationCalls).toHaveLength(0);
    expect(fs.sequence).toEqual([`symlink:${resolve("linked")}`]);
    expect(mutationCount(fs.sequence)).toBe(0);
  });

  it("propagates the wrapper filesystem exception without delegation", async () => {
    const loaded = await loadMockedPlanPackUpdate();
    delegatedBasePlan = basePlan("1.0.0");
    const failure = new Error("symlink-probe");
    const fs = recordingFs({
      isSymbolicLink: async () => {
        throw failure;
      },
    });
    await expect(
      loaded.planPackUpdate({ root: suppliedRoot }, fs),
    ).rejects.toBe(failure);
    expect(delegationCalls).toHaveLength(0);
    expect(fs.sequence).toEqual([`symlink:${resolvedRoot}`]);
    expect(mutationCount(fs.sequence)).toBe(0);
  });

  it("passes nodeFileSystem when fs is omitted", async () => {
    const loaded = await loadMockedPlanPackUpdate();
    delegatedBasePlan = basePlan("1.1.0");
    const result = await loaded.planPackUpdate({ root: suppliedRoot });
    expect(delegationCalls).toHaveLength(1);
    expect(delegationCalls[0]!.fs).toBe(loaded.nodeFileSystem);
    expect(delegationCalls[0]!.options).toStrictEqual({ root: resolvedRoot });
    expect(result).toBe(delegatedBasePlan);
  });
});

describe("P1K.12 planPackUpdate target-version identity", () => {
  it.each([
    {
      name: "omitted target matches the default",
      packVersion: "1.1.0",
      targetPackVersion: undefined,
      expected: "1.1.0",
    },
    {
      name: "omitted target differs from the base",
      packVersion: "1.0.0",
      targetPackVersion: undefined,
      expected: "1.1.0",
    },
    {
      name: "explicit undefined uses the default",
      packVersion: "1.0.0",
      targetPackVersion: undefined,
      explicitUndefined: true,
      expected: "1.1.0",
    },
    {
      name: "explicit target matches the base",
      packVersion: "2.4.0",
      targetPackVersion: "2.4.0",
      expected: "2.4.0",
    },
    {
      name: "explicit target differs from the base",
      packVersion: "1.0.0",
      targetPackVersion: "3.0.0",
      expected: "3.0.0",
    },
    {
      name: "explicit empty string stays empty",
      packVersion: "1.0.0",
      targetPackVersion: "",
      expected: "",
    },
    {
      name: "empty string matches an empty base",
      packVersion: "",
      targetPackVersion: "",
      expected: "",
    },
    {
      name: "null coalesces to the default",
      packVersion: "1.0.0",
      targetPackVersion: null,
      expected: "1.1.0",
    },
  ])(
    "$name",
    async ({ packVersion, targetPackVersion, explicitUndefined, expected }) => {
      const loaded = await loadMockedPlanPackUpdate();
      const base = basePlan(packVersion);
      delegatedBasePlan = base;
      const before = JSON.stringify(base);
      const fs = recordingFs({});
      const options = {
        root: suppliedRoot,
        ...(explicitUndefined || targetPackVersion !== undefined
          ? { targetPackVersion }
          : {}),
      } as PlanPackUpdateOptions;
      const result = await loaded.planPackUpdate(options, fs);
      expect(delegationCalls).toHaveLength(1);
      expectDelegatedOptions(delegationCalls[0]!.options, {
        root: resolvedRoot,
      });
      expect(delegationCalls[0]!.fs).toBe(fs);
      expectVersionResult(result, base, expected, before);
      expect(mutationCount(fs.sequence)).toBe(0);
    },
  );
});

describe("P1K.12 planPackUpdate real planner integration", () => {
  it("rejects a real symlink root with the wrapper message", async () => {
    const parent = await mkdtemp(join(tmpdir(), "intentloom-p1k12-"));
    scratch.push(parent);
    const real = join(parent, "real");
    const link = join(parent, "link");
    await mkdir(real);
    await symlink(real, link);
    const relativeRoot = relative(process.cwd(), link);
    for (const root of [relativeRoot, link]) {
      const error = await planPackUpdate({ root }).then(
        () => {
          throw new Error("planPackUpdate fulfilled");
        },
        (caught: unknown) => caught,
      );
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe(wrapperMessage);
    }
    expect((await readdir(parent)).toSorted()).toEqual(["link", "real"]);
  });

  it("rejects on the second symlink check with the delegate message", async () => {
    let checks = 0;
    const fs = recordingFs({
      isSymbolicLink: async () => {
        checks += 1;
        return checks > 1;
      },
    });
    const error = await planPackUpdate({ root: suppliedRoot }, fs).then(
      () => {
        throw new Error("planPackUpdate fulfilled");
      },
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(TypeError);
    expect((error as Error).constructor).toBe(Error);
    expect((error as Error).message).toBe(delegateMessage);
    expect(fs.sequence).toEqual([
      `symlink:${resolvedRoot}`,
      `symlink:${resolvedRoot}`,
    ]);
    expect(mutationCount(fs.sequence)).toBe(0);
  });

  it("propagates the delegate filesystem exception", async () => {
    const failure = new TypeError("delegate-symlink");
    let checks = 0;
    const fs = recordingFs({
      isSymbolicLink: async () => {
        checks += 1;
        if (checks > 1) throw failure;
        return false;
      },
    });
    await expect(planPackUpdate({ root: suppliedRoot }, fs)).rejects.toBe(
      failure,
    );
    expect(fs.sequence).toEqual([
      `symlink:${resolvedRoot}`,
      `symlink:${resolvedRoot}`,
    ]);
    expect(mutationCount(fs.sequence)).toBe(0);
  });

  it("propagates an fs.list failure and does not read artifacts", async () => {
    const failure = new Error("list-probe");
    const fs = recordingFs({
      isSymbolicLink: async () => false,
      list: async () => {
        throw failure;
      },
      read: async () => {
        throw new Error("read should not run");
      },
    });
    await expect(planPackUpdate({ root: suppliedRoot }, fs)).rejects.toBe(
      failure,
    );
    expect(fs.sequence).toEqual([
      `symlink:${resolvedRoot}`,
      `symlink:${resolvedRoot}`,
      `list:${resolvedRoot}`,
    ]);
    expect(mutationCount(fs.sequence)).toBe(0);
  });

  it("omits one failed read, skips secret and traversal entries, and keeps a later artifact", async () => {
    const entryContent = "entrypoint fixture";
    const watchContent = "duty watch fixture";
    const readFailure = new Error("broken-artifact");
    const fs = recordingFs({
      isSymbolicLink: async () => false,
      list: async () => [
        "BROKEN.md",
        "AGENT_START_HERE.md",
        "../escape",
        "..",
        "",
        "/etc/passwd",
        "node_modules/pkg/index.js",
        ".env",
        ".env.local",
        "keys/server.pem",
        "DUTY_WATCH.md",
      ],
      read: async (path) => {
        if (path === resolve(resolvedRoot, "BROKEN.md")) throw readFailure;
        if (path === resolve(resolvedRoot, "AGENT_START_HERE.md")) {
          return entryContent;
        }
        if (path === resolve(resolvedRoot, "DUTY_WATCH.md"))
          return watchContent;
        throw new Error(`unexpected read ${path}`);
      },
    });
    const result = await planPackUpdate({ root: suppliedRoot }, fs);
    const expectedBase = planGovernanceAdoption({
      projectId: "project",
      packId: "duty-watch",
      packVersion: "1.0.0",
      artifacts: [
        {
          path: "AGENT_START_HERE.md",
          contentHash: checksum(entryContent),
          ownership: ownershipClassForPath("AGENT_START_HERE.md"),
          roleCandidates: roleCandidatesForPath("AGENT_START_HERE.md"),
        },
        {
          path: "DUTY_WATCH.md",
          contentHash: checksum(watchContent),
          ownership: ownershipClassForPath("DUTY_WATCH.md"),
          roleCandidates: roleCandidatesForPath("DUTY_WATCH.md"),
        },
      ],
    });
    expect(fs.sequence).toEqual([
      `symlink:${resolvedRoot}`,
      `symlink:${resolvedRoot}`,
      `list:${resolvedRoot}`,
      `read:${resolve(resolvedRoot, "AGENT_START_HERE.md")}`,
      `read:${resolve(resolvedRoot, "BROKEN.md")}`,
      `read:${resolve(resolvedRoot, "DUTY_WATCH.md")}`,
    ]);
    expect(result.planId).toBe(expectedBase.planId);
    expect(result.repositoryHash).toBe(expectedBase.repositoryHash);
    expect(result.packVersion).toBe("1.1.0");
    expect(expectedBase.packVersion).toBe("1.0.0");
    expect(result.packId).toBe("duty-watch");
    expect(result.projectId).toBe("project");
    expect(
      result.operations.find((item) => item.path === "AGENT_START_HERE.md")
        ?.expectedCurrentHash,
    ).toBe(checksum(entryContent));
    expect(
      result.operations.find((item) => item.path === "DUTY_WATCH.md")
        ?.expectedCurrentHash,
    ).toBe(checksum(watchContent));
    expect(result.mappings.some((item) => item.path === "BROKEN.md")).toBe(
      false,
    );
    expect(result.operations.some((item) => item.path === "BROKEN.md")).toBe(
      false,
    );
    expect(result).not.toBe(readFailure);
    expect(mutationCount(fs.sequence)).toBe(0);
  });
});
