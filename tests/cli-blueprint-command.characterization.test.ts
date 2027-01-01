import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  clearFoundationBlueprintStore,
  clearFoundationWorkshopStore,
  createFoundationWorkshop,
  recordFoundationWorkshopAnswer,
} from "@intentloom/application";
import { runCliEntry } from "../packages/cli/src/cli-entry.js";

const catalogRoot = resolve("catalog");

afterEach(() => {
  clearFoundationWorkshopStore();
  clearFoundationBlueprintStore();
});

function seed(workshopId: string) {
  createFoundationWorkshop({
    root: "/tmp/foundation-blueprint-cli-characterization",
    idea: "Local-first desktop planning tool",
    workshopId,
  });
  recordFoundationWorkshopAnswer(workshopId, {
    questionId: "fq8_offline_required",
    value: "yes",
    confidence: "confirmed",
    timestamp: Date.now(),
  });
}

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCliEntry(
    args,
    { catalogRoot },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout, stderr };
}

describe("blueprint command characterization", () => {
  it("proposes, compares, approves, and revokes with the current human bytes", async () => {
    seed("w-blueprint");

    const proposed = await invoke([
      "blueprint",
      "propose",
      "--workshop-id",
      "w-blueprint",
    ]);
    expect(proposed).toEqual({
      exitCode: 0,
      stdout: ["Blueprint proposal for w-blueprint"],
      stderr: [],
    });

    const compared = await invoke([
      "blueprint",
      "compare",
      "minimal",
      "recommended",
      "--workshop-id",
      "w-blueprint",
    ]);
    expect(compared).toEqual({
      exitCode: 0,
      stdout: ["Blueprint compare for w-blueprint"],
      stderr: [],
    });

    const approved = await invoke([
      "blueprint",
      "approve",
      "--workshop-id",
      "w-blueprint",
      "--tier",
      "recommended",
      "--approver",
      "reviewer",
    ]);
    expect(approved).toEqual({
      exitCode: 0,
      stdout: ["Blueprint approval for w-blueprint"],
      stderr: [],
    });

    const revoked = await invoke([
      "blueprint",
      "revoke",
      "--workshop-id",
      "w-blueprint",
    ]);
    expect(revoked).toEqual({
      exitCode: 0,
      stdout: ["Blueprint approval revoked for w-blueprint"],
      stderr: [],
    });
  });

  it("keeps required-field and approval-boundary messages", async () => {
    seed("w-blueprint-bounds");

    expect(await invoke(["blueprint", "propose"])).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["Error: workshopId is required for 'blueprint-propose'"],
    });
    expect(await invoke(["blueprint", "propose", "--workshop-id", ""])).toEqual(
      {
        exitCode: 2,
        stdout: [],
        stderr: ["Error: workshopId is required for 'blueprint-propose'"],
      },
    );
    expect(
      await invoke([
        "blueprint",
        "compare",
        "--workshop-id",
        "w-blueprint-bounds",
      ]),
    ).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: [
        "Error: leftTier and rightTier are required for blueprint-compare",
      ],
    });
    expect(
      await invoke([
        "blueprint",
        "compare",
        "minimal",
        "--workshop-id",
        "w-blueprint-bounds",
      ]),
    ).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: [
        "Error: leftTier and rightTier are required for blueprint-compare",
      ],
    });
    expect(
      await invoke([
        "blueprint",
        "approve",
        "--workshop-id",
        "w-blueprint-bounds",
        "--approver",
        "reviewer",
      ]),
    ).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["Error: tier is required for blueprint-approve"],
    });
    expect(
      await invoke([
        "blueprint",
        "revoke",
        "--workshop-id",
        "w-blueprint-bounds",
      ]),
    ).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["No blueprint approval found for workshop 'w-blueprint-bounds'"],
    });
    expect(
      await invoke(["blueprint", "propose", "--workshop-id", "missing"]),
    ).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["unknown foundation workshop 'missing'"],
    });
  });

  it("keeps JSON contracts and the omitted-approver default", async () => {
    seed("w-blueprint-json");

    const proposal = await invoke([
      "blueprint",
      "propose",
      "--workshop-id",
      "w-blueprint-json",
      "--json",
    ]);
    expect(proposal.exitCode).toBe(0);
    expect(JSON.parse(proposal.stdout[0] ?? "")).toMatchObject({
      schemaVersion: "urn:intentloom:schema:foundation-blueprint-proposal:1",
      workshopId: "w-blueprint-json",
      workshopUnchanged: true,
      recommended: { tier: "recommended" },
    });

    const compared = await invoke([
      "blueprint",
      "compare",
      "--workshop-id",
      "w-blueprint-json",
      "--left-tier",
      "minimal",
      "--right-tier",
      "extensible",
      "--json",
    ]);
    expect(compared.exitCode).toBe(0);
    expect(JSON.parse(compared.stdout[0] ?? "")).toMatchObject({
      schemaVersion: "urn:intentloom:schema:foundation-blueprint-compare:1",
      workshopId: "w-blueprint-json",
      leftTier: "minimal",
      rightTier: "extensible",
    });

    const approved = await invoke([
      "blueprint",
      "approve",
      "--workshop-id",
      "w-blueprint-json",
      "--tier",
      "minimal",
      "--json",
    ]);
    expect(approved.exitCode).toBe(0);
    expect(JSON.parse(approved.stdout[0] ?? "")).toMatchObject({
      schemaVersion: "urn:intentloom:schema:foundation-blueprint-approval:1",
      workshopId: "w-blueprint-json",
      tier: "minimal",
      approval: { status: "approved", approver: "local-user" },
    });

    const revoked = await invoke([
      "blueprint",
      "revoke",
      "--workshop-id",
      "w-blueprint-json",
      "--json",
    ]);
    expect(revoked.exitCode).toBe(0);
    expect(JSON.parse(revoked.stdout[0] ?? "")).toMatchObject({
      schemaVersion: "urn:intentloom:schema:foundation-blueprint-approval:1",
      workshopId: "w-blueprint-json",
      tier: "minimal",
      approval: { status: "revoked", approver: "local-user" },
    });
  });

  it("still proposes when unused blueprint flags are present", async () => {
    seed("w-blueprint-extra");
    const proposed = await invoke([
      "blueprint",
      "propose",
      "--workshop-id",
      "w-blueprint-extra",
      "--tier",
      "minimal",
      "--approver",
      "reviewer",
      "--left-tier",
      "minimal",
      "--right-tier",
      "extensible",
    ]);
    expect(proposed).toEqual({
      exitCode: 0,
      stdout: ["Blueprint proposal for w-blueprint-extra"],
      stderr: [],
    });
  });
});
