import {
  FIRST_PARTY_CATALOG_ENTRIES,
  diffEngineeringQualityPackUpdates,
  inspectEngineeringCatalogEntry,
  searchEngineeringCatalog,
  verifyQuarantineArtifact,
} from "@intentloom/application";
import type { WorkspaceCommandResult } from "../engineering-workspace/engineering-workspace-command-result.js";

export function runPacksCliCommand(
  command: "list" | "search" | "inspect" | "verify" | "diff",
  args: {
    readonly json?: boolean;
    readonly query?: string;
    readonly entryId?: string;
    readonly quarantineArtifact?: unknown;
    readonly oldVersion?: string;
    readonly newVersion?: string;
  },
): WorkspaceCommandResult {
  const json = args.json ?? false;

  if (command === "list") {
    const stdout = json
      ? JSON.stringify(FIRST_PARTY_CATALOG_ENTRIES, null, 2)
      : `Catalog Entries: ${FIRST_PARTY_CATALOG_ENTRIES.length} entries available`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "search") {
    const query = args.query !== undefined ? { query: args.query } : {};
    const result = searchEngineeringCatalog(FIRST_PARTY_CATALOG_ENTRIES, query);
    const stdout = json
      ? JSON.stringify(result, null, 2)
      : `Found ${result.total} pack(s)`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "inspect") {
    return inspectCatalogPack(args, json);
  }

  if (command === "verify") {
    return verifyCatalogPack(args, json);
  }

  if (command === "diff") {
    return diffCatalogPack(args, json);
  }

  return { exitCode: 1, stdout: "", stderr: `Unknown command: '${command}'` };
}

function inspectCatalogPack(
  args: { readonly entryId?: string },
  json: boolean,
): WorkspaceCommandResult {
  if (!args.entryId) {
    return {
      exitCode: 1,
      stdout: "",
      stderr: "Error: entryId is required for inspect",
    };
  }
  try {
    const entry = inspectEngineeringCatalogEntry(
      FIRST_PARTY_CATALOG_ENTRIES,
      args.entryId,
    );
    const stdout = json
      ? JSON.stringify(entry, null, 2)
      : `Pack: ${entry.id} v${entry.version} (${entry.name})`;
    return { exitCode: 0, stdout, stderr: "" };
  } catch (err: unknown) {
    return { exitCode: 1, stdout: "", stderr: String(err) };
  }
}

function verifyCatalogPack(
  args: { readonly entryId?: string; readonly quarantineArtifact?: unknown },
  json: boolean,
): WorkspaceCommandResult {
  if (!args.entryId) {
    return {
      exitCode: 1,
      stdout: "",
      stderr: "Error: entryId required for verify",
    };
  }
  try {
    const entry = inspectEngineeringCatalogEntry(
      FIRST_PARTY_CATALOG_ENTRIES,
      args.entryId,
    );
    const res = verifyQuarantineArtifact(
      entry,
      args.quarantineArtifact as string,
    );
    const stdout = json
      ? JSON.stringify(res, null, 2)
      : `Verified: ${res.quarantineState}`;
    return {
      exitCode: res.quarantineState === "verified" ? 0 : 1,
      stdout,
      stderr: res.failureReason ?? "",
    };
  } catch (err: unknown) {
    return { exitCode: 1, stdout: "", stderr: String(err) };
  }
}

function diffCatalogPack(
  args: {
    readonly entryId?: string;
    readonly oldVersion?: string;
    readonly newVersion?: string;
  },
  json: boolean,
): WorkspaceCommandResult {
  if (!args.entryId || !args.oldVersion || !args.newVersion) {
    return {
      exitCode: 1,
      stdout: "",
      stderr: "Error: entryId, oldVersion, and newVersion required for diff",
    };
  }
  try {
    const currentEntry = inspectEngineeringCatalogEntry(
      FIRST_PARTY_CATALOG_ENTRIES,
      args.entryId,
      args.oldVersion,
    );
    const targetEntry = inspectEngineeringCatalogEntry(
      FIRST_PARTY_CATALOG_ENTRIES,
      args.entryId,
      args.newVersion,
    );

    const diff = diffEngineeringQualityPackUpdates(currentEntry, targetEntry);
    const stdout = json
      ? JSON.stringify(diff, null, 2)
      : `Pack Diff: ${diff.packId} (${diff.changeType})`;
    return { exitCode: 0, stdout, stderr: "" };
  } catch (err: unknown) {
    return { exitCode: 1, stdout: "", stderr: String(err) };
  }
}
