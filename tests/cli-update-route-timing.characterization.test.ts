import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyProjectAdoption,
  createMemoryFileSystem,
  planFeature,
  planPackUpdate,
} from "@intentloom/application";
import { stableStringify } from "@intentloom/core/adoption";
import { runUpdateCommand } from "../packages/cli/src/commands/update/update-command.js";
import { createCliArtifactValidator } from "../packages/cli/src/project/project-metadata.js";

vi.mock(
  import("../packages/cli/src/project/project-metadata.js"),
  async (importOriginal) => {
    const actual = await importOriginal();
    return {
      ...actual,
      createCliArtifactValidator: vi.fn(actual.createCliArtifactValidator),
    };
  },
);
vi.mock(import("@intentloom/application"), { spy: true });

const catalogRoot = resolve("catalog");
const io = { stdout: () => undefined, stderr: () => undefined };

afterEach(() => {
  vi.mocked(createCliArtifactValidator).mockReset();
  vi.mocked(planPackUpdate).mockReset();
  vi.mocked(applyProjectAdoption).mockReset();
  vi.mocked(planFeature).mockReset();
});

describe("update route timing characterization", () => {
  it("starts plan only after catalog validation", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolveGate) => {
      release = resolveGate;
    });
    const actual = vi
      .mocked(createCliArtifactValidator)
      .getMockImplementation();
    vi.mocked(createCliArtifactValidator).mockImplementation(async (root) => {
      await gate;
      return actual!(root);
    });
    let started = false;
    vi.mocked(planPackUpdate).mockImplementation(async () => {
      started = true;
      return {
        schemaVersion: 1,
        packId: "duty-watch",
        packVersion: "1.1.0",
        projectId: "project",
        repositoryHash: "hash",
        automaticApplyAllowed: true,
        mappings: [],
        findings: [],
        operations: [],
        validations: [],
        exceptions: [],
        planId: "plan-timing",
      };
    });

    const pending = runUpdateCommand(
      ["update", "--plan", "--root", "/project"],
      { catalogRoot, fileSystem: createMemoryFileSystem() },
      io,
    );
    expect(started).toBe(false);
    release();
    await expect(pending).resolves.toBe(0);
    expect(started).toBe(true);
  });

  it("starts apply only after catalog validation", async () => {
    const fileSystem = createMemoryFileSystem({
      "/project/DUTY_WATCH.md": "duty watch log",
    });
    const plan = await planPackUpdate({ root: "/project" }, fileSystem);
    fileSystem.files.set("/project/plan.json", stableStringify(plan));

    let release!: () => void;
    const gate = new Promise<void>((resolveGate) => {
      release = resolveGate;
    });
    const actual = vi
      .mocked(createCliArtifactValidator)
      .getMockImplementation();
    vi.mocked(createCliArtifactValidator).mockImplementation(async (root) => {
      await gate;
      return actual!(root);
    });
    let started = false;
    vi.mocked(applyProjectAdoption).mockImplementation(async () => {
      started = true;
      return {
        status: "success",
        appliedOperations: [],
        createdFiles: [],
        updatedFiles: [],
      };
    });

    const pending = runUpdateCommand(
      ["update", "--apply", "plan.json", "--root", "/project"],
      { catalogRoot, fileSystem },
      io,
    );
    expect(started).toBe(false);
    release();
    await expect(pending).resolves.toBe(0);
    expect(started).toBe(true);
  });

  it("starts standard feature planning only after catalog validation", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolveGate) => {
      release = resolveGate;
    });
    const actual = vi
      .mocked(createCliArtifactValidator)
      .getMockImplementation();
    vi.mocked(createCliArtifactValidator).mockImplementation(async (root) => {
      await gate;
      return actual!(root);
    });
    let started = false;
    vi.mocked(planFeature).mockImplementation(async () => {
      started = true;
      return '{"featureBrief":{"id":"timing-task"}}';
    });

    const pending = runUpdateCommand(
      ["update", "--root", "/project", "--task", "timing-task"],
      { catalogRoot, fileSystem: createMemoryFileSystem() },
      io,
    );
    expect(started).toBe(false);
    release();
    await expect(pending).resolves.toBe(0);
    expect(started).toBe(true);
  });

  it("starts apply in the same turn after the plan file is read", async () => {
    const fileSystem = createMemoryFileSystem({
      "/project/DUTY_WATCH.md": "duty watch log",
    });
    const plan = await planPackUpdate({ root: "/project" }, fileSystem);
    const planText = stableStringify(plan);
    fileSystem.files.set("/project/plan.json", planText);

    let release!: () => void;
    const gate = new Promise<void>((resolveGate) => {
      release = resolveGate;
    });
    let notifyReadEntered!: () => void;
    const readEntered = new Promise<void>((resolveEntered) => {
      notifyReadEntered = resolveEntered;
    });
    const originalRead = fileSystem.read.bind(fileSystem);
    fileSystem.read = async (path: string) => {
      if (path.endsWith("plan.json")) {
        notifyReadEntered();
        await gate;
        return planText;
      }
      return originalRead(path);
    };

    let applyStarted = false;
    vi.mocked(applyProjectAdoption).mockImplementation(async () => {
      applyStarted = true;
      return {
        status: "success",
        appliedOperations: [],
        createdFiles: [],
        updatedFiles: [],
      };
    });

    const pending = runUpdateCommand(
      ["update", "--apply", "plan.json", "--root", "/project"],
      { catalogRoot, fileSystem },
      io,
    );
    await readEntered;
    expect(applyStarted).toBe(false);
    release();
    await Promise.resolve();
    await Promise.resolve();
    expect(applyStarted).toBe(true);
    await expect(pending).resolves.toBe(0);
  });
});
