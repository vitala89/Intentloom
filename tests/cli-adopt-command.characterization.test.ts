import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createMemoryFileSystem,
  planProjectAdoption,
} from "@intentloom/application";
import { stableStringify } from "@intentloom/core/adoption";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const root = "/project";

async function invoke(
  args: readonly string[],
  fileSystem: ReturnType<typeof createMemoryFileSystem>,
) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(
    args,
    { catalogRoot, fileSystem },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout: stdout.join(""), stderr: stderr.join("") };
}

function dutyWatchProject() {
  return createMemoryFileSystem({
    [`${root}/docs/product/CURRENT_STATE.md`]: "current focus",
    [`${root}/AGENT_START_HERE.md`]: "start here",
    [`${root}/DUTY_WATCH.md`]: "duty watch log",
    [`${root}/AGENTS.md`]: "working agreements",
    [`${root}/ROADMAP.md`]: "roadmap milestones",
    [`${root}/CHANGELOG.md`]: "changelog entries",
    [`${root}/SECURITY.md`]: "security policy",
    [`${root}/.claude/CLAUDE.md`]: "claude instructions",
  });
}

const planHumanBytes = `Adoption Plan: duty-watch (v1.0.0)
Project ID: project
Repository Hash: 6c4352a78d918e6717c7a5034b5d21d344a7a76f735625f75e51b0db04d2b0f9
Automatic Apply Allowed: yes

Role Mappings:
  agent-entrypoint               -> AGENT_START_HERE.md (project-owned)
  changelog                      -> CHANGELOG.md (project-owned)
  duty-watch-log                 -> DUTY_WATCH.md (project-owned)
  operational-project-state      -> docs/product/CURRENT_STATE.md (project-owned)
  provider-instructions:claude   -> .claude/CLAUDE.md (provider-derivative)
  roadmap                        -> ROADMAP.md (project-owned)
  security-policy                -> SECURITY.md (project-owned)
  working-agreement              -> AGENTS.md (project-owned)

Findings:
  (none)

Operations:
  [map-existing] AGENTS.md (automatic-safe) — Use the existing AGENTS.md as working-agreement.
  [map-existing] ROADMAP.md (automatic-safe) — Use the existing ROADMAP.md as roadmap.
  [map-existing] AGENT_START_HERE.md (automatic-safe) — Use the existing AGENT_START_HERE.md as agent-entrypoint.
  [map-existing] docs/product/CURRENT_STATE.md (automatic-safe) — Use the existing docs/product/CURRENT_STATE.md as operational-project-state.
  [map-existing] .claude/CLAUDE.md (automatic-safe) — Use the existing .claude/CLAUDE.md as provider-instructions:claude.
  [map-existing] SECURITY.md (automatic-safe) — Use the existing SECURITY.md as security-policy.
  [map-existing] CHANGELOG.md (automatic-safe) — Use the existing CHANGELOG.md as changelog.
  [map-existing] DUTY_WATCH.md (automatic-safe) — Use the existing DUTY_WATCH.md as duty-watch-log.
`;

describe("adopt command characterization", () => {
  it("prints exact plan human bytes and writes the same text without a trailing newline", async () => {
    const fs = dutyWatchProject();
    const before = new Map(fs.files);

    expect(await invoke(["adopt", "--plan", root], fs)).toEqual({
      exitCode: 0,
      stdout: planHumanBytes,
      stderr: "",
    });
    expect(fs.files).toEqual(before);

    const outputFs = dutyWatchProject();
    const written = await invoke(
      ["adopt", "--plan", root, "--output", "adoption-plan.txt"],
      outputFs,
    );
    expect(written).toEqual({
      exitCode: 0,
      stdout: planHumanBytes,
      stderr: "",
    });
    expect(outputFs.files.get(`${root}/adoption-plan.txt`)).toBe(
      planHumanBytes.slice(0, -1),
    );
  });

  it("prints compact stable plan JSON and writes the same bytes", async () => {
    const fs = dutyWatchProject();
    const plan = await planProjectAdoption({ root }, fs);
    const expected = `${stableStringify(plan)}\n`;

    expect(await invoke(["adopt", "--plan", root, "--json"], fs)).toEqual({
      exitCode: 0,
      stdout: expected,
      stderr: "",
    });
    expect(expected.startsWith('{"automaticApplyAllowed":true,')).toBe(true);

    const outputFs = dutyWatchProject();
    expect(
      await invoke(
        ["adopt", "--plan", root, "--json", "--output", "adoption-plan.json"],
        outputFs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: expected,
      stderr: "",
    });
    expect(outputFs.files.get(`${root}/adoption-plan.json`)).toBe(
      expected.slice(0, -1),
    );
  });

  it("prints exact apply human and pretty JSON bytes", async () => {
    const fs = dutyWatchProject();
    const plan = await planProjectAdoption({ root }, fs);
    fs.files.set(`${root}/plan.json`, stableStringify(plan));

    expect(await invoke(["adopt", "--apply", "plan.json", root], fs)).toEqual({
      exitCode: 0,
      stdout:
        "Adoption apply status: success\nApplied operations: 8\nCreated files: 0\nUpdated files: 0\n",
      stderr: "",
    });

    const jsonFs = dutyWatchProject();
    const jsonPlan = await planProjectAdoption({ root }, jsonFs);
    jsonFs.files.set(`${root}/plan.json`, stableStringify(jsonPlan));
    const jsonResult = await invoke(
      ["adopt", "--apply", "plan.json", root, "--json"],
      jsonFs,
    );
    expect(jsonResult.exitCode).toBe(0);
    expect(jsonResult.stderr).toBe("");
    expect(jsonResult.stdout.startsWith('{\n  "status": "success",\n')).toBe(
      true,
    );
    expect(jsonResult.stdout.endsWith("}\n")).toBe(true);
    expect(JSON.parse(jsonResult.stdout)).toMatchObject({
      status: "success",
      createdFiles: [],
      updatedFiles: [],
    });
  });

  it("prints standard dry-run proposal bytes without writing files", async () => {
    const fs = createMemoryFileSystem({
      [`${root}/README.md`]: "project\n",
    });
    const before = new Map(fs.files);
    const human = await invoke(["adopt", "--root", root, "--dry-run"], fs);

    expect(human.exitCode).toBe(0);
    expect(human.stderr).toBe("");
    expect(
      human.stdout.startsWith(
        "Detected profile: generic\nWorkspace topology: none\nApplication status: not-requested\n",
      ),
    ).toBe(true);
    expect(
      human.stdout.endsWith(
        "map-existing-project-owned           README.md — existing project document maps to the public-readme concept Next: Keep the existing file project-owned and record the mapping only.",
      ),
    ).toBe(true);
    expect(human.stdout.endsWith("\n")).toBe(false);
    expect(fs.files).toEqual(before);

    const jsonFs = createMemoryFileSystem({
      [`${root}/README.md`]: "project\n",
    });
    const json = await invoke(
      ["adopt", "--root", root, "--dry-run", "--json"],
      jsonFs,
    );
    expect(json.exitCode).toBe(0);
    expect(json.stdout.startsWith('{\n  "kind": "adoption-proposal",\n')).toBe(
      true,
    );
    expect(json.stdout.endsWith("}")).toBe(true);
    expect(JSON.parse(json.stdout)).toMatchObject({
      kind: "adoption-proposal",
      applicationStatus: "not-requested",
      applied: false,
    });
  });
});
