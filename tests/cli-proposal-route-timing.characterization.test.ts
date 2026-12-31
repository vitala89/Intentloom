import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applySkillMutationPlan,
  listSkillProposals,
} from "@intentloom/application";
import { runProposalCommand } from "../packages/cli/src/commands/proposal/proposal-command.js";

vi.mock(import("@intentloom/application"), { spy: true });

const io = { stdout: () => undefined, stderr: () => undefined };

afterEach(() => {
  vi.mocked(listSkillProposals).mockReset();
  vi.mocked(applySkillMutationPlan).mockReset();
});

describe("proposal route timing characterization", () => {
  it("starts list without unmatched-route microtasks", async () => {
    let started = false;
    vi.mocked(listSkillProposals).mockImplementation(async () => {
      started = true;
      return [];
    });

    const pending = runProposalCommand(
      ["proposal", "list", "--root", "/project"],
      {},
      io,
    );
    expect(started).toBe(true);
    await expect(pending).resolves.toBe(0);
  });

  it("starts apply without unmatched-route microtasks", async () => {
    let started = false;
    vi.mocked(applySkillMutationPlan).mockImplementation(async () => {
      return { id: "prop-cli-parity", state: "approved" } as never;
    });
    const fileSystem = {
      exists: async () => {
        started = true;
        return true;
      },
      read: async () =>
        JSON.stringify({
          schemaVersion: "1",
          id: "plan-1",
          action: "approve",
          proposalId: "prop-cli-parity",
          targetState: "approved",
          checksum: "abc",
          createdAt: "2023-11-14T22:13:20.000Z",
        }),
    };

    const pending = runProposalCommand(
      ["proposal", "apply", "--root", "/project", "--plan-file", "plan.json"],
      { fileSystem: fileSystem as never },
      io,
    );
    expect(started).toBe(true);
    await expect(pending).resolves.toBe(0);
  });
});
