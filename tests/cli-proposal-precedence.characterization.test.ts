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

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(timestamp));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("proposal command precedence characterization", () => {
  it("keeps flag precedence for create, plan, and apply inputs", async () => {
    const root = "/project/proposal-precedence";
    const fs = createMemoryFileSystem({
      [join(root, "input/proposal.json")]: JSON.stringify({
        ...proposalData,
        id: "from-file",
      }),
    });

    expect(
      await invoke(
        [
          "proposal",
          "create",
          "--root",
          root,
          "--json-input",
          JSON.stringify({ ...proposalData, id: "from-json" }),
          "--file",
          "../outside.json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Created skill proposal [from-json]",
      stderr: "",
    });
    expect(
      await invoke(
        ["proposal", "create", "--root", root, "--file", "input/proposal.json"],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Created skill proposal [from-file]",
      stderr: "",
    });
    expect(
      await invoke(
        [
          "proposal",
          "list",
          "--root",
          root,
          "--trust-class",
          "agent-generated",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "- [from-json] auth-guard-pattern (v1.0.0) [State: proposed] (Trust: agent-generated)\n- [from-file] auth-guard-pattern (v1.0.0) [State: proposed] (Trust: agent-generated)",
      stderr: "",
    });

    await invoke(
      ["evaluate", "run", "--root", root, "--proposal-id", "from-json"],
      fs,
    );
    await invoke(
      [
        "proposal",
        "approve",
        "--root",
        root,
        "--id",
        "from-json",
        "--evidence",
        "signoff",
      ],
      fs,
    );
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
          "from-json",
          "--proposal-id",
          "from-file",
        ],
        fs,
      ),
    ).toMatchObject({
      exitCode: 0,
      stdout: expect.stringContaining("plan-skill-from-json-1700000000000"),
    });

    await invoke(
      [
        "proposal",
        "plan",
        "--root",
        root,
        "--action",
        "deprecate",
        "--id",
        "from-json",
        "--output",
        "good-plan.json",
      ],
      fs,
    );
    await fs.write(join(root, "bad.json"), "{");
    expect(
      await invoke(
        [
          "proposal",
          "apply",
          "--root",
          root,
          "--plan-file",
          "good-plan.json",
          "--file",
          "bad.json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Applied skill mutation plan: proposal [from-json] state is now deprecated",
      stderr: "",
    });
  });
});
