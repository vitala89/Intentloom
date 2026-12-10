import {
  EXISTING_PROJECT_FIXTURE_IDS,
  createExistingProjectFixtureFileSystem,
  getExistingProjectFixture,
  loadExistingProjectFixtureCatalog,
} from "./fixtures/existing-project-fixtures.js";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildExistingProjectWorkspaceViewModel,
  prepareExistingProjectWorkspace,
} from "@intentloom/application";
import {
  renderExistingProjectWorkspaceText,
  runExistingProjectWorkspaceCliCommand,
} from "../packages/cli/src/existing-project/existing-project-workspace-command.js";

const catalog = loadExistingProjectFixtureCatalog();

describe("Existing project Desktop and TUI viewmodels", () => {
  it("builds workspace viewmodels for frozen fixture IDs", async () => {
    for (const fixtureId of EXISTING_PROJECT_FIXTURE_IDS) {
      const fixture = getExistingProjectFixture(catalog, fixtureId);
      const fixtureRoot = resolve(fixture.root);
      const fs = createExistingProjectFixtureFileSystem(fixture);
      const overview = await prepareExistingProjectWorkspace(
        {
          root: fixtureRoot,
          scope: fixture.scope,
          now: () => 1_700_000_000_000,
        },
        fs,
      );
      const viewmodel = buildExistingProjectWorkspaceViewModel(
        overview,
        "ready",
      );
      expect(viewmodel.root).toBe(fixtureRoot);
      expect(viewmodel.profile).toBe(fixture.expected.inspectProfile);
    }
  });

  it("renders accessible text summary for tauri-detected fixture", async () => {
    const fixture = getExistingProjectFixture(
      catalog,
      "existing-fixture-tauri-detected",
    );
    const fixtureRoot = resolve(fixture.root);
    const fs = createExistingProjectFixtureFileSystem(fixture);
    const overview = await prepareExistingProjectWorkspace(
      {
        root: fixtureRoot,
        scope: fixture.scope,
        now: () => 1_700_000_000_000,
      },
      fs,
    );
    const viewmodel = buildExistingProjectWorkspaceViewModel(overview, "ready");
    const text = renderExistingProjectWorkspaceText(viewmodel);

    expect(text).toContain("Existing Project Workspace:");
    expect(text).toContain("Specialized candidates: 1");
    expect(text).toContain("pack-tauri-desktop");
    expect(text).toContain("Flow:");
  });

  it("keeps CLI prepare parity with workspace viewmodels for frozen fixtures", async () => {
    for (const fixtureId of EXISTING_PROJECT_FIXTURE_IDS) {
      const fixture = getExistingProjectFixture(catalog, fixtureId);
      const fixtureRoot = resolve(fixture.root);
      const fs = createExistingProjectFixtureFileSystem(fixture);
      const overview = await prepareExistingProjectWorkspace(
        {
          root: fixtureRoot,
          scope: fixture.scope,
          now: () => 1_700_000_000_000,
        },
        fs,
      );
      const viewmodel = buildExistingProjectWorkspaceViewModel(
        overview,
        "ready",
      );
      const cliResult = await runExistingProjectWorkspaceCliCommand("prepare", {
        root: fixtureRoot,
        scope: fixture.scope,
        json: true,
        fs,
      });
      expect(cliResult.exitCode).toBe(0);
      const cliParsed = JSON.parse(cliResult.stdout) as {
        profile: string;
        specializedCandidateCount: number;
      };
      expect(cliParsed.profile).toBe(viewmodel.profile);
      expect(cliParsed.specializedCandidateCount).toBe(
        viewmodel.specializedCandidateCount,
      );
    }
  });
});
