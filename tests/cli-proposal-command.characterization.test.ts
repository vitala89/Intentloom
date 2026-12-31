import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryFileSystem } from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const timestamp = "2023-11-14T22:13:20.000Z";
const proposalData = {
  id: "prop-cli-parity",
  name: "auth-guard-pattern",
  version: "1.0.0",
  sourceTaskIds: ["task-101"],
  observedPattern: "Repeated JWT validation logic across endpoints",
  confidence: 0.9,
  uncertainty: "May require adapter-specific auth token headers",
  requestedCapabilities: ["auth-middleware"],
  supportedProfiles: ["full-stack"],
  validationExpectations: ["Unit tests for JWT header parsing"],
  privacyImpact: "None. Auth headers are sanitized.",
  trustClass: "agent-generated" as const,
  content: "## Auth Guard Procedure\n1. Intercept request.\n2. Verify token.",
};

const proposalJson = {
  schemaVersion: "1",
  id: "prop-cli-parity",
  name: "auth-guard-pattern",
  version: "1.0.0",
  state: "proposed",
  sourceTaskIds: ["task-101"],
  observedPattern: "Repeated JWT validation logic across endpoints",
  confidence: 0.9,
  uncertainty: "May require adapter-specific auth token headers",
  requestedCapabilities: ["auth-middleware"],
  supportedProfiles: ["full-stack"],
  validationExpectations: ["Unit tests for JWT header parsing"],
  privacyImpact: "None. Auth headers are sanitized.",
  trustClass: "agent-generated",
  content: "## Auth Guard Procedure\n1. Intercept request.\n2. Verify token.",
  createdAt: timestamp,
  updatedAt: timestamp,
};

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
  return { exitCode, stdout: stdout.join("\n"), stderr: stderr.join("\n") };
}

async function createProposal(
  fileSystem: ReturnType<typeof createMemoryFileSystem>,
  root: string,
  data: typeof proposalData = proposalData,
) {
  return invoke(
    [
      "proposal",
      "create",
      "--root",
      root,
      "--json-input",
      JSON.stringify(data),
    ],
    fileSystem,
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(timestamp));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("proposal command characterization", () => {
  it("prints exact create, list, get, approve, plan, and apply bytes", async () => {
    const root = "/project/proposal-bytes";
    const fs = createMemoryFileSystem();

    expect(await invoke(["proposal", "list", "--root", root], fs)).toEqual({
      exitCode: 0,
      stdout: "",
      stderr: "",
    });
    expect(await createProposal(fs, root)).toEqual({
      exitCode: 0,
      stdout: "Created skill proposal [prop-cli-parity]",
      stderr: "",
    });
    expect(await invoke(["proposal", "list", "--root", root], fs)).toEqual({
      exitCode: 0,
      stdout:
        "- [prop-cli-parity] auth-guard-pattern (v1.0.0) [State: proposed] (Trust: agent-generated)",
      stderr: "",
    });
    expect(
      await invoke(["proposal", "list", "--root", root, "--json"], fs),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify([proposalJson], null, 2),
      stderr: "",
    });
    expect(
      await invoke(
        ["proposal", "get", "--root", root, "--id", "prop-cli-parity"],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "[prop-cli-parity] auth-guard-pattern (v1.0.0)\nState: proposed\nTrust: agent-generated\nObserved Pattern: Repeated JWT validation logic across endpoints",
      stderr: "",
    });

    await invoke(
      ["evaluate", "run", "--root", root, "--proposal-id", "prop-cli-parity"],
      fs,
    );
    expect(
      await invoke(
        [
          "proposal",
          "approve",
          "--root",
          root,
          "--id",
          "prop-cli-parity",
          "--evidence",
          "Manual Security Sign-off",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Approved skill proposal [prop-cli-parity]",
      stderr: "",
    });
    expect(
      await invoke(
        [
          "proposal",
          "get",
          "--root",
          root,
          "--id",
          "prop-cli-parity",
          "--json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify(
        {
          schemaVersion: "1",
          id: "prop-cli-parity",
          name: "auth-guard-pattern",
          version: "1.0.0",
          state: "approved",
          sourceTaskIds: ["task-101"],
          observedPattern: "Repeated JWT validation logic across endpoints",
          confidence: 0.9,
          uncertainty: "May require adapter-specific auth token headers",
          requestedCapabilities: ["auth-middleware"],
          supportedProfiles: ["full-stack"],
          validationExpectations: ["Unit tests for JWT header parsing"],
          privacyImpact: "None. Auth headers are sanitized.",
          trustClass: "agent-generated",
          content:
            "## Auth Guard Procedure\n1. Intercept request.\n2. Verify token.",
          approvalEvidence: "Manual Security Sign-off",
          createdAt: timestamp,
          updatedAt: timestamp,
        },
        null,
        2,
      ),
      stderr: "",
    });

    const planId = "plan-skill-prop-cli-parity-1700000000000";
    const checksum = createHash("sha256")
      .update(`${planId}:deprecate:prop-cli-parity:deprecated:`)
      .digest("hex");
    const plan = {
      schemaVersion: "1",
      id: planId,
      action: "deprecate",
      proposalId: "prop-cli-parity",
      targetState: "deprecated",
      checksum,
      createdAt: timestamp,
    };
    expect(
      await invoke(
        [
          "proposal",
          "plan",
          "--root",
          root,
          "--action",
          "deprecate",
          "--proposal-id",
          "prop-cli-parity",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Prepared skill mutation plan [${planId}] (deprecate -> deprecated) checksum=${checksum}\n`,
      stderr: "",
    });
    expect(
      await invoke(
        [
          "proposal",
          "plan",
          "--root",
          root,
          "--action",
          "deprecate",
          "--id",
          "prop-cli-parity",
          "--output",
          ".aif/memory/plan.json",
          "--json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `${JSON.stringify(plan, null, 2)}\n`,
      stderr: "",
    });
    expect(await fs.read(join(root, ".aif/memory/plan.json"))).toBe(
      `${JSON.stringify(plan, null, 2)}\n`,
    );
    expect(
      await invoke(
        [
          "proposal",
          "apply",
          "--root",
          root,
          "--plan-file",
          ".aif/memory/plan.json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Applied skill mutation plan: proposal [prop-cli-parity] state is now deprecated",
      stderr: "",
    });
  });
});
