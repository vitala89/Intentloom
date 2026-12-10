import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearFoundationBlueprintStore,
  clearFoundationScaffoldApplyResults,
  clearFoundationScaffoldStore,
  clearFoundationWorkshopStore,
  clearInceptionSessionStore,
} from "@intentloom/application";
import { runCliEntry } from "../packages/cli/src/cli-entry.js";

vi.mock("node:crypto", async (importOriginal) => ({
  ...(await importOriginal<typeof import("node:crypto")>()),
  randomBytes: (size: number) => Buffer.alloc(size, 0xab),
  randomUUID: () => "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
}));

const now = 1765324800000;
const workshopId = `fnd_abababab_${now}`;
const sessionId = `inc_abababab_${now}`;
const root = "/intentloom-presentation-fixture";

beforeEach(() => {
  vi.spyOn(Date, "now").mockReturnValue(now);
});

afterEach(() => {
  vi.restoreAllMocks();
  clearFoundationScaffoldApplyResults();
  clearFoundationScaffoldStore();
  clearFoundationBlueprintStore();
  clearFoundationWorkshopStore();
  clearInceptionSessionStore();
});

function recorder(json: boolean) {
  return async (label: string, args: string[], expectedExit = 0) => {
    const stdout: string[] = [];
    const stderr: string[] = [];
    const exitCode = await runCliEntry(
      json ? [...args, "--json"] : args,
      { catalogRoot: "catalog" },
      {
        stdout: (message) => stdout.push(message),
        stderr: (message) => stderr.push(message),
      },
    );
    expect(exitCode).toBe(expectedExit);
    // Escape the captured strings so snapshot line endings never affect the bytes.
    expect({
      exitCode,
      stdout: stdout.map(escapeBytes),
      stderr: stderr.map(escapeBytes),
    }).toMatchSnapshot(label);
    return stdout[0];
  };
}

function escapeBytes(value: string) {
  return JSON.stringify(Buffer.from(value, "utf8").toString("utf8"));
}

function answer(questionId: string, value: string) {
  return [
    "--json-input",
    JSON.stringify({
      questionId,
      value,
      confidence: "confirmed",
      timestamp: now,
    }),
  ];
}

describe.each([false, true])("engineering workspace with JSON %s", (json) => {
  it("captures foundation workshop and discovery output", async () => {
    expect.hasAssertions();
    const record = recorder(json);
    const workshop = ["--workshop-id", workshopId];
    await record("missing root", ["foundation", "start"], 2);
    await record(
      "invalid idea",
      ["foundation", "start", "--root", root, "--idea", " "],
      2,
    );
    await record("start", [
      "foundation",
      "start",
      "--root",
      root,
      "--idea",
      "Strict TypeScript helper library",
    ]);
    await record("get", ["foundation", "get", ...workshop]);
    await record("questions", ["foundation", "questions", ...workshop]);
    await record("answer", [
      "foundation",
      "answer",
      ...workshop,
      ...answer("fq5_workflow", "Library consumers import typed helpers"),
    ]);
    await record("pending questions", [
      "foundation",
      "questions",
      ...workshop,
      "--pending-only",
    ]);
    await record("summary", ["foundation", "summarize", ...workshop]);
    await record("empty conflicts", ["foundation", "conflicts", ...workshop]);
    await record("readiness", ["foundation", "readiness", ...workshop]);
    await record("adaptive questions", [
      "foundation",
      "discover-questions",
      ...workshop,
      "--effort",
      "high",
    ]);
    await record("discovery turn", [
      "foundation",
      "discover-turn",
      ...workshop,
    ]);
    await record("configured discovery turn", [
      "foundation",
      "discover-turn",
      ...workshop,
      "--effort",
      "low",
      "--turn-index",
      "2",
      "--model-profile",
      "fixture",
    ]);
    await record("export", ["foundation", "export", ...workshop]);
    await record("delete", ["foundation", "delete", ...workshop]);
    await record(
      "deleted workshop lookup",
      ["foundation", "get", ...workshop],
      2,
    );
  });

  it.each(["foundation", "blueprint"])(
    "captures blueprint output through %s",
    async (family) => {
      expect.hasAssertions();
      const record = recorder(json);
      const workshop = ["--workshop-id", workshopId];
      await record("start", [
        "foundation",
        "start",
        "--root",
        root,
        "--idea",
        "Strict TypeScript helper library",
      ]);
      const blueprint = (action: string, ...args: string[]) => [
        family,
        family === "foundation" ? `blueprint-${action}` : action,
        ...workshop,
        ...args,
      ];
      await record("propose", blueprint("propose"));
      await record("missing tiers", blueprint("compare"), 2);
      const comparison =
        family === "foundation"
          ? ["--left-tier", "minimal", "--right-tier", "recommended"]
          : ["minimal", "recommended"];
      await record("compare", blueprint("compare", ...comparison));
      await record("missing approval tier", blueprint("approve"), 2);
      await record(
        "approve",
        blueprint("approve", "--tier", "recommended", "--approver", "reviewer"),
      );
      await record("revoke", blueprint("revoke"));
    },
  );

  it("captures scaffold approval, comparison, apply and rollback", async () => {
    const record = recorder(json);
    const workshop = ["--workshop-id", workshopId];
    await record("start", [
      "foundation",
      "start",
      "--root",
      root,
      "--idea",
      "Strict TypeScript helper library",
    ]);
    await record("answer", [
      "foundation",
      "answer",
      ...workshop,
      ...answer("fq5_workflow", "Library consumers import typed helpers"),
    ]);
    await record(
      "no approval",
      ["foundation", "scaffold-prepare", ...workshop],
      2,
    );
    await record("approve", [
      "foundation",
      "blueprint-approve",
      ...workshop,
      "--tier",
      "recommended",
    ]);
    const preparation = ["foundation", "scaffold-prepare", ...workshop];
    await record("prepare with default root", preparation);
    const planResult = await recorder(true)("plan with explicit root", [
      ...preparation,
      "--root",
      "/intentloom-scaffold-fixture",
    ]);
    const plan = JSON.parse(planResult!).record.plan;
    expect(plan.root).toBe("/intentloom-scaffold-fixture");
    const scaffold = (action: string, ...args: string[]) => [
      "foundation",
      `scaffold-${action}`,
      ...workshop,
      "--plan-id",
      plan.planId,
      ...args,
    ];
    await record("get", scaffold("get"));
    await record("compare empty root", scaffold("compare"));
    await record(
      "compare collision",
      scaffold("compare", "--existing-paths", "package.json"),
    );
    await record("validate", scaffold("validate"));
    await record("no apply to roll back", scaffold("rollback"), 2);
    await record(
      "apply with collision",
      scaffold("apply", "--existing-paths", "package.json"),
      2,
    );
    await record(
      "apply without grant",
      scaffold("apply", "--granted-capabilities", "filesystem.write"),
      2,
    );
    await record("apply", scaffold("apply"));
    await record("rollback", scaffold("rollback"));
    await record("already rolled back", scaffold("rollback"), 2);
  });

  it("captures inception session output", async () => {
    expect.hasAssertions();
    const record = recorder(json);
    const session = ["--session-id", sessionId];
    await record("missing root", ["inception", "start"], 2);
    await record(
      "invalid idea",
      ["inception", "start", "--root", root, "--idea", " "],
      2,
    );
    await record("start", [
      "inception",
      "start",
      "--root",
      root,
      "--idea",
      "Strict TypeScript helper library",
    ]);
    await record("get", ["inception", "get", ...session]);
    await record("questions", ["inception", "questions", ...session]);
    await record("answer", [
      "inception",
      "answer",
      ...session,
      ...answer("q1_target_audience", "Library consumers"),
    ]);
    await record("pending questions", [
      "inception",
      "questions",
      ...session,
      "--pending-only",
    ]);
    await record("summary", ["inception", "summarize", ...session]);
    await record("empty conflicts", ["inception", "conflicts", ...session]);
    await record("export", ["inception", "export", ...session]);
    await record("delete", ["inception", "delete", ...session]);
    await record("deleted session lookup", ["inception", "get", ...session], 2);
  });

  it("captures dispatcher and adapter argument errors", async () => {
    expect.hasAssertions();
    const families = [
      { family: "foundation", idFlag: "--workshop-id" },
      { family: "inception", idFlag: "--session-id" },
    ];
    const record = recorder(json);
    for (const { family, idFlag } of families) {
      await record(`${family} unknown command`, [family, "missing"], 2);
      await record(`${family} missing id`, [family, "get"], 2);
      await record(
        `${family} missing flag value`,
        [family, "get", idFlag, "--pending-only"],
        2,
      );
      await record(
        `${family} malformed JSON`,
        [family, "answer", idFlag, "fixture", "--json-input", "{"],
        2,
      );
      await record(
        `${family} missing answer`,
        [family, "answer", idFlag, "fixture"],
        2,
      );
    }
    await record(
      "scaffold missing workshop id",
      ["foundation", "scaffold-get"],
      2,
    );
    await record(
      "scaffold missing plan id",
      ["foundation", "scaffold-get", "--workshop-id", "fixture"],
      2,
    );
    await record(
      "scaffold malformed flags",
      ["foundation", "scaffold-apply", "--unknown"],
      2,
    );
    await record(
      "blueprint invalid tier",
      ["blueprint", "approve", "--tier", "invalid"],
      2,
    );
    await record(
      "discovery invalid turn index",
      ["foundation", "discover-turn", "--turn-index", "-1"],
      2,
    );
  });
});
