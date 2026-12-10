import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createBoundedExecutionFixtureFileSystem,
  loadBoundedExecutionFixtureCatalog,
} from "./fixtures/bounded-execution-fixtures.js";
import {
  createContinuousLoopFixtureFileSystem,
  loadContinuousLoopFixtureCatalog,
} from "./fixtures/continuous-loop-fixtures.js";
import {
  createExistingProjectFixtureFileSystem,
  loadExistingProjectFixtureCatalog,
} from "./fixtures/existing-project-fixtures.js";
import {
  createFeatureIntentFixtureFileSystem,
  loadFeatureIntentFixtureCatalog,
} from "./fixtures/feature-intent-fixtures.js";
import {
  runBoundedExecutionWorkspaceCliCommand as boundedExecution,
  runContinuousLoopWorkspaceCliCommand as continuousLoop,
  runExistingProjectWorkspaceCliCommand as existingProject,
  runFeatureIntentWorkspaceCliCommand as featureIntent,
} from "./fixtures/workspace-command-bindings.js";

// These isolated file systems contain POSIX paths on every host.
vi.mock("node:path", async (importOriginal) => {
  const { posix } = await importOriginal<typeof import("node:path")>();
  return { ...posix, default: posix };
});

function catalogPath(family: string): string {
  return fileURLToPath(
    new URL(`./fixtures/${family}/workspace-states.v1.json`, import.meta.url),
  );
}

function capture(
  label: string,
  result: { exitCode: number; stdout: string; stderr: string },
  expectedExit = 0,
): void {
  expect(result.exitCode).toBe(expectedExit);
  // Escape line breaks so snapshots preserve the exact channel bytes.
  expect({
    exitCode: result.exitCode,
    stdout: JSON.stringify(Buffer.from(result.stdout, "utf8").toString("utf8")),
    stderr: JSON.stringify(Buffer.from(result.stderr, "utf8").toString("utf8")),
  }).toMatchSnapshot(label);
}

beforeEach(() => {
  vi.spyOn(Date, "now").mockReturnValue(1_700_000_000_000);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe.each([false, true])("workspace commands with JSON %s", (json) => {
  it("captures bounded execution listings, previews, execution, and errors", async () => {
    expect.hasAssertions();
    const { fixtures } = loadBoundedExecutionFixtureCatalog(
      catalogPath("bounded-execution"),
    );
    capture("operations", await boundedExecution("operations", { json }));
    capture("missing root", await boundedExecution("prepare", { json }), 1);
    capture(
      "missing summary",
      await boundedExecution("execute", {
        json,
        root: "/project",
        title: "Task",
      }),
      1,
    );
    for (const fixture of fixtures) {
      const options = { ...fixture, json };
      capture(
        `${fixture.fixtureId} prepare`,
        await boundedExecution("prepare", {
          ...options,
          fs: createBoundedExecutionFixtureFileSystem(fixture),
        }),
      );
      capture(
        `${fixture.fixtureId} execute`,
        await boundedExecution("execute", {
          ...options,
          fs: createBoundedExecutionFixtureFileSystem(fixture),
        }),
      );
    }
    capture(
      "invalid intent",
      await boundedExecution("prepare", {
        json,
        root: "/project",
        title: " ",
        summary: "Task summary",
      }),
      1,
    );
  });

  it("captures continuous loop listings, previews, execution, and errors", async () => {
    expect.hasAssertions();
    const { fixtures } = loadContinuousLoopFixtureCatalog(
      catalogPath("continuous-loop"),
    );
    capture("operations", await continuousLoop("operations", { json }));
    capture("missing root", await continuousLoop("prepare", { json }), 1);
    capture(
      "missing snapshots",
      await continuousLoop("execute", { json, root: "/project" }),
      1,
    );
    for (const fixture of fixtures) {
      const options = { ...fixture, json };
      capture(
        `${fixture.fixtureId} prepare`,
        await continuousLoop("prepare", {
          ...options,
          fs: createContinuousLoopFixtureFileSystem(fixture),
        }),
      );
      capture(
        `${fixture.fixtureId} execute`,
        await continuousLoop("execute", {
          ...options,
          fs: createContinuousLoopFixtureFileSystem(fixture),
        }),
      );
    }
  });

  it("captures existing project scopes, scans, and errors", async () => {
    expect.hasAssertions();
    const { fixtures } = loadExistingProjectFixtureCatalog(
      catalogPath("existing-project"),
    );
    capture("scopes", await existingProject("scopes", { json }));
    capture("missing root", await existingProject("prepare", { json }), 1);
    capture(
      "invalid scope",
      await existingProject("prepare", {
        json,
        root: "/project",
        scope: "wide",
      }),
      1,
    );
    for (const fixture of fixtures) {
      capture(
        fixture.fixtureId,
        await existingProject("prepare", {
          ...fixture,
          json,
          fs: createExistingProjectFixtureFileSystem(fixture),
        }),
      );
    }
    capture(
      "default scope on empty tree",
      await existingProject("prepare", {
        root: "/project/empty",
        json,
        fs: createExistingProjectFixtureFileSystem({
          ...fixtures[0]!,
          root: "/project/empty",
          initialTree: {},
        }),
      }),
    );
  });

  it("captures feature intent listings, preparation, analysis, and errors", async () => {
    expect.hasAssertions();
    const { fixtures } = loadFeatureIntentFixtureCatalog(
      catalogPath("feature-intent"),
    );
    capture("operations", await featureIntent("operations", { json }));
    capture("missing root", await featureIntent("prepare", { json }), 1);
    capture(
      "missing title",
      await featureIntent("analyze", {
        json,
        root: "/project",
        summary: "Task",
      }),
      1,
    );
    for (const fixture of fixtures) {
      const options = { ...fixture, json };
      capture(
        `${fixture.fixtureId} prepare`,
        await featureIntent("prepare", {
          ...options,
          fs: createFeatureIntentFixtureFileSystem(fixture),
        }),
      );
      capture(
        `${fixture.fixtureId} analyze`,
        await featureIntent("analyze", {
          ...options,
          fs: createFeatureIntentFixtureFileSystem(fixture),
        }),
      );
    }
    capture(
      "invalid intent",
      await featureIntent("analyze", {
        json,
        root: "/project",
        title: " ",
        summary: "Task summary",
      }),
      1,
    );
  });
});
