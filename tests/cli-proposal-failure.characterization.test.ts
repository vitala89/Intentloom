import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createMemoryFileSystem } from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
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
  fileSystem = createMemoryFileSystem(),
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

describe("proposal command failure characterization", () => {
  it("keeps parser and required-flag failures on exit 2", async () => {
    expect(await invoke(["proposal", "archive"])).toEqual({
      exitCode: 2,
      stdout: "",
      stderr:
        "proposal requires list, get, create, approve, plan, or apply subcommand",
    });
    expect(await invoke(["proposal", "get", "--root", "/project"])).toEqual({
      exitCode: 3,
      stdout: "",
      stderr: "Proposal not found: --root\n",
    });
    expect(
      await invoke(["proposal", "approve", "--root", "/project", "--id", "x"]),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "proposal approve requires --id <id> and --evidence <evidence>",
    });
    expect(
      await invoke([
        "proposal",
        "create",
        "--root",
        "/project",
        "--json-input",
        "{",
      ]),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr:
        "Expected property name or '}' in JSON at position 1 (line 1 column 2)",
    });
  });

  it("keeps resolveWithin containment for create, plan, and apply paths", async () => {
    const root = "/project/proposal-containment";
    const fs = createMemoryFileSystem();
    expect(
      await invoke(
        ["proposal", "create", "--root", root, "--file", "../outside.json"],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path escapes the supplied root: ../outside.json",
    });
    await invoke(
      [
        "proposal",
        "create",
        "--root",
        root,
        "--json-input",
        JSON.stringify(proposalData),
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
          "prop-cli-parity",
          "--output",
          "../outside-plan.json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path escapes the supplied root: ../outside-plan.json",
    });
    expect(
      await invoke(
        ["proposal", "apply", "--root", root, "--plan-file", "../plan.json"],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path escapes the supplied root: ../plan.json",
    });
  });

  it("keeps approval evidence, evaluation gates, and plan checksum rules", async () => {
    const root = "/project/proposal-approval";
    const fs = createMemoryFileSystem();
    await invoke(
      [
        "proposal",
        "create",
        "--root",
        root,
        "--json-input",
        JSON.stringify(proposalData),
      ],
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
          "signoff",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr:
        "Activation blocked: skill proposal prop-cli-parity has no evaluation records",
    });

    await invoke(
      ["evaluate", "run", "--root", root, "--proposal-id", "prop-cli-parity"],
      fs,
    );
    await invoke(
      [
        "proposal",
        "approve",
        "--root",
        root,
        "--id",
        "prop-cli-parity",
        "--evidence",
        "signoff",
      ],
      fs,
    );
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
        "plan.json",
      ],
      fs,
    );
    const plan = JSON.parse(await fs.read(join(root, "plan.json"))) as {
      id: string;
      checksum: string;
    };
    const proposalBefore = await fs.read(
      join(root, ".aif/memory/proposals/prop-cli-parity.json"),
    );
    await fs.write(
      join(root, "tampered.json"),
      `${JSON.stringify({ ...plan, checksum: "tampered" }, null, 2)}\n`,
    );
    expect(
      await invoke(
        ["proposal", "apply", "--root", root, "--plan-file", "tampered.json"],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "skill mutation plan checksum mismatch",
    });
    expect(
      await fs.read(join(root, ".aif/memory/proposals/prop-cli-parity.json")),
    ).toBe(proposalBefore);
    expect(
      [...fs.files.keys()].some((path) =>
        path.includes("/.aif/memory/mutations/"),
      ),
    ).toBe(false);

    const missingRoot = "/project/proposal-missing-checksum";
    const missingFs = createMemoryFileSystem();
    await invoke(
      [
        "proposal",
        "create",
        "--root",
        missingRoot,
        "--json-input",
        JSON.stringify(proposalData),
      ],
      missingFs,
    );
    await missingFs.write(
      join(missingRoot, "plan.json"),
      `${JSON.stringify({ ...plan, checksum: undefined }, null, 2)}\n`,
    );
    expect(
      await invoke(
        [
          "proposal",
          "apply",
          "--root",
          missingRoot,
          "--plan-file",
          "plan.json",
        ],
        missingFs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "checksum must be a non-empty string",
    });
  });
});
