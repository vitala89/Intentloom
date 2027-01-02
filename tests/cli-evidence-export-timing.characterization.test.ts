import { afterEach, describe, expect, it, vi } from "vitest";
import { readFile } from "node:fs/promises";
import { collectGitEvidence } from "@intentloom/evidence-git";
import { importProviderExport } from "@intentloom/evidence-provider";
import { runEvidenceCommand } from "../packages/cli/src/commands/evidence/evidence-command.js";

vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs/promises")>();
  return {
    ...actual,
    readFile: vi.fn<typeof actual.readFile>(actual.readFile),
  };
});
vi.mock(import("@intentloom/evidence-git"), { spy: true });
vi.mock(import("@intentloom/evidence-provider"), { spy: true });

const io = { stdout: () => undefined, stderr: () => undefined };
const exportPayload = JSON.stringify({
  pullRequests: [{ number: 7, createdAt: "2026-01-01T00:00:00Z" }],
});

afterEach(() => {
  vi.mocked(readFile).mockReset();
  vi.mocked(collectGitEvidence).mockReset();
  vi.mocked(importProviderExport).mockClear();
});

function deferRead(): {
  readonly resolve: (value: string) => void;
  readonly reject: (error: Error) => void;
} {
  let resolve!: (value: string) => void;
  let reject!: (error: Error) => void;
  vi.mocked(readFile).mockImplementation(
    () =>
      new Promise<string>((next, fail) => {
        resolve = next;
        reject = fail;
      }),
  );
  return {
    resolve: (value) => resolve(value),
    reject: (error) => reject(error),
  };
}

function stubGit(): void {
  vi.mocked(collectGitEvidence).mockResolvedValue({
    root: ".",
    status: "unavailable",
    commitLimit: 50,
    commits: [],
    diagnostics: [],
  });
}

describe("evidence export timing characterization", () => {
  it("imports a readable export before a second post-read microtask", async () => {
    const pendingRead = deferRead();
    const pending = runEvidenceCommand(
      [
        "evidence",
        "import",
        "--provider",
        "github",
        "--file",
        "export.json",
        "--project-key",
        "org/repo",
        "--json",
      ],
      io,
    );
    expect(readFile).toHaveBeenCalled();
    expect(importProviderExport).not.toHaveBeenCalled();

    pendingRead.resolve(exportPayload);
    await Promise.resolve();
    expect(importProviderExport).toHaveBeenCalledOnce();
    await expect(pending).resolves.toBe(0);
  });

  it("starts git collection for a readable analyze export before a second post-read microtask", async () => {
    const pendingRead = deferRead();
    stubGit();
    const pending = runEvidenceCommand(
      [
        "evidence",
        "analyze",
        "--provider",
        "github",
        "--file",
        "export.json",
        "--project-key",
        "org/repo",
        "--root",
        ".",
        "--json",
      ],
      io,
    );
    expect(readFile).toHaveBeenCalled();
    expect(importProviderExport).not.toHaveBeenCalled();
    expect(collectGitEvidence).not.toHaveBeenCalled();

    pendingRead.resolve(exportPayload);
    await Promise.resolve();
    expect(importProviderExport).toHaveBeenCalledOnce();
    expect(collectGitEvidence).toHaveBeenCalledOnce();
    await expect(pending).resolves.toBe(3);
  });

  it("writes an unreadable import before a second post-read microtask", async () => {
    const pendingRead = deferRead();
    const stdout: string[] = [];
    const pending = runEvidenceCommand(
      [
        "evidence",
        "import",
        "--provider",
        "github",
        "--file",
        "missing.json",
        "--project-key",
        "org/repo",
        "--json",
      ],
      { stdout: (message) => stdout.push(message), stderr: () => undefined },
    );
    expect(readFile).toHaveBeenCalled();

    pendingRead.reject(new Error("ENOENT"));
    await Promise.resolve();
    expect(importProviderExport).not.toHaveBeenCalled();
    expect(stdout).toHaveLength(1);
    await expect(pending).resolves.toBe(3);
  });

  it("starts git collection after an unreadable analyze export before a second post-read microtask", async () => {
    const pendingRead = deferRead();
    stubGit();
    const pending = runEvidenceCommand(
      [
        "evidence",
        "analyze",
        "--provider",
        "github",
        "--file",
        "missing.json",
        "--project-key",
        "org/repo",
        "--root",
        ".",
        "--json",
      ],
      io,
    );
    expect(readFile).toHaveBeenCalled();
    expect(collectGitEvidence).not.toHaveBeenCalled();

    pendingRead.reject(new Error("ENOENT"));
    await Promise.resolve();
    expect(importProviderExport).not.toHaveBeenCalled();
    expect(collectGitEvidence).toHaveBeenCalledOnce();
    await expect(pending).resolves.toBe(3);
  });
});
