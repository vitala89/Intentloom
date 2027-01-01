import { describe, expect, it } from "vitest";
import { runCliEntry } from "../packages/cli/src/cli-entry.js";
import { runSpecializedPacksCliCommand } from "../packages/cli/src/commands/specialized-packs/specialized-packs-catalog-command.js";
import { runSpecializedPacksExternalCliCommand } from "../packages/cli/src/commands/specialized-packs/specialized-packs-external-pack-command.js";
import {
  computeExternalSpecializedPackDigest,
  createMemoryFileSystem,
} from "@intentloom/application";
import {
  QUALITY_PACK_ACTIVATION_SCHEMA_URN,
  QUALITY_SPECIALIZED_PACK_SCHEMA_URN,
  type QualitySpecializedPackManifest,
} from "@intentloom/protocol";

const projectRoot = "/project";
const declaredLicense = "MIT";

function externalManifest(): QualitySpecializedPackManifest {
  return {
    schemaVersion: QUALITY_SPECIALIZED_PACK_SCHEMA_URN,
    id: "pack-reviewed-org-mlops",
    version: "1.0.0",
    name: "Reviewed Org MLOps Pack",
    publisher: "Example Org",
    targetDisciplineIds: ["discipline-ml-ai"],
    providedArchitectureStrategies: ["batch-inference"],
    providedRuleIds: ["MLOPS-001-dataset-pin"],
    requiredTooling: [],
    permissionsRequired: ["project.files.read"],
    conflicts: [],
    dependencies: [],
  };
}

function sourceFor(manifest: QualitySpecializedPackManifest) {
  return {
    kind: "local" as const,
    locator: "./packs/mlops.json",
    pin: "local-v1",
    digest: computeExternalSpecializedPackDigest(manifest),
  };
}

function approvalFor(manifest: QualitySpecializedPackManifest) {
  return {
    schemaVersion: QUALITY_PACK_ACTIVATION_SCHEMA_URN,
    decision: "approve" as const,
    reviewerId: "reviewer-ada",
    source: sourceFor(manifest),
  };
}

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCliEntry(
    args,
    { catalogRoot: "catalog" },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout, stderr };
}

describe("specialized packs command input characterization", () => {
  it("keeps first-party list, explain, detect, and checks behavior", async () => {
    const list = await invoke(["specialized-packs", "list"]);
    expect(list).toEqual({
      exitCode: 0,
      stdout: ["Specialized packs: 4 first-party entries"],
      stderr: [],
    });

    const unused = await invoke([
      "specialized-packs",
      "list",
      "--manifest-json",
      "{}",
    ]);
    expect(unused.exitCode).toBe(0);
    expect(unused.stdout).toEqual(["Specialized packs: 4 first-party entries"]);

    const explain = await invoke([
      "specialized-packs",
      "explain",
      "--pack-id",
      "pack-tauri-desktop",
    ]);
    expect(explain).toEqual({
      exitCode: 0,
      stdout: ["Pack: pack-tauri-desktop v1.0.0 (Tauri Desktop Pack)"],
      stderr: [],
    });

    const missingExplain = await runSpecializedPacksCliCommand("explain", {
      json: false,
    });
    expect(missingExplain).toEqual({
      exitCode: 1,
      stdout: "",
      stderr: "Error: packId is required for explain",
    });

    const missingDetect = await invoke(["specialized-packs", "detect"]);
    expect(missingDetect).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["Error: root is required for detect and compatibility"],
    });

    const missingChecks = await invoke(["specialized-packs", "checks"]);
    expect(missingChecks).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["Error: root is required for checks"],
    });
  });

  it("keeps last parsed --pack-ids on compatibility filtering", async () => {
    const result = await invoke([
      "specialized-packs",
      "compatibility",
      "--root",
      process.cwd(),
      "--pack-ids",
      "pack-tauri-desktop,unknown",
      "--pack-ids",
      "unknown",
    ]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toEqual(["Compatible specialized packs: none"]);
  });

  it("keeps external preview and activate input contracts", async () => {
    const missingManifest = await invoke([
      "specialized-packs",
      "external",
      "preview",
    ]);
    expect(missingManifest).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["--manifest-file or --manifest-json is required for preview"],
    });

    const bothManifests = await invoke([
      "specialized-packs",
      "external",
      "preview",
      "--manifest-file",
      "m.json",
      "--manifest-json",
      "{}",
    ]);
    expect(bothManifests).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: [
        "only one of --manifest-file or --manifest-json is allowed for preview",
      ],
    });

    const missingSource = await runSpecializedPacksExternalCliCommand(
      "preview",
      {
        manifestJson: JSON.stringify(externalManifest()),
        declaredPublisher: "Example Org",
        declaredLicense,
        json: true,
      },
    );
    expect(missingSource).toEqual({
      exitCode: 1,
      stdout: "",
      stderr: "Error: --source-json is required",
    });

    const missingPublisher = await runSpecializedPacksExternalCliCommand(
      "preview",
      {
        manifestJson: JSON.stringify(externalManifest()),
        sourceJson: JSON.stringify(sourceFor(externalManifest())),
        declaredLicense,
        json: true,
      },
    );
    expect(missingPublisher).toEqual({
      exitCode: 1,
      stdout: "",
      stderr: "Error: --declared-publisher and --declared-license are required",
    });
  });

  it("keeps preview success, approval exclusivity, and activate fail-closed paths", async () => {
    const manifest = externalManifest();
    const preview = await runSpecializedPacksExternalCliCommand("preview", {
      manifestJson: JSON.stringify(manifest),
      sourceJson: JSON.stringify(sourceFor(manifest)),
      declaredPublisher: manifest.publisher,
      declaredLicense,
      json: true,
    });
    expect(preview.exitCode).toBe(0);
    expect(JSON.parse(preview.stdout)).toMatchObject({
      status: "ready-for-review",
      packId: manifest.id,
    });

    const bothApprovals = await runSpecializedPacksExternalCliCommand(
      "activate",
      {
        root: projectRoot,
        manifestJson: JSON.stringify(manifest),
        sourceJson: JSON.stringify(sourceFor(manifest)),
        declaredPublisher: manifest.publisher,
        declaredLicense,
        approvalFile: "approval.json",
        approvalJson: JSON.stringify(approvalFor(manifest)),
        json: true,
        fs: createMemoryFileSystem({ [projectRoot]: "" }),
      },
    );
    expect(bothApprovals).toEqual({
      exitCode: 1,
      stdout: "",
      stderr: "only one of --approval-file or --approval-json is allowed",
    });

    const missingApproval = await invoke([
      "specialized-packs",
      "external",
      "activate",
      "--root",
      projectRoot,
      "--manifest-json",
      JSON.stringify(manifest),
      "--source-json",
      JSON.stringify(sourceFor(manifest)),
      "--declared-publisher",
      manifest.publisher,
      "--declared-license",
      declaredLicense,
    ]);
    expect(missingApproval.exitCode).toBe(2);
    expect(missingApproval.stderr).toEqual([
      "--approval-file or --approval-json is required for activate",
    ]);

    const missingRoot = await runSpecializedPacksExternalCliCommand(
      "activate",
      {
        manifestJson: JSON.stringify(manifest),
        sourceJson: JSON.stringify(sourceFor(manifest)),
        declaredPublisher: manifest.publisher,
        declaredLicense,
        approvalJson: JSON.stringify(approvalFor(manifest)),
        json: true,
      },
    );
    expect(missingRoot).toEqual({
      exitCode: 1,
      stdout: "",
      stderr: "Error: --root is required for activate",
    });
  });

  it("activates only with a matching approval and does not write on preview", async () => {
    const manifest = externalManifest();
    const fs = createMemoryFileSystem({ [projectRoot]: "" });
    const preview = await runSpecializedPacksExternalCliCommand("preview", {
      manifestJson: JSON.stringify(manifest),
      sourceJson: JSON.stringify(sourceFor(manifest)),
      declaredPublisher: manifest.publisher,
      declaredLicense,
      json: true,
    });
    expect(preview.exitCode).toBe(0);
    expect(await fs.exists(`${projectRoot}/.aif/extension-lock.json`)).toBe(
      false,
    );

    const denied = await runSpecializedPacksExternalCliCommand("activate", {
      root: projectRoot,
      manifestJson: JSON.stringify(manifest),
      sourceJson: JSON.stringify(sourceFor(manifest)),
      declaredPublisher: manifest.publisher,
      declaredLicense,
      approvalJson: JSON.stringify({
        ...approvalFor(manifest),
        source: {
          ...sourceFor(manifest),
          digest:
            "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
      }),
      json: true,
      fs,
    });
    expect(denied.exitCode).toBe(1);
    expect(JSON.parse(denied.stdout).status).toBe("denied");
    expect(await fs.exists(`${projectRoot}/.aif/extension-lock.json`)).toBe(
      false,
    );

    const applied = await runSpecializedPacksExternalCliCommand("activate", {
      root: projectRoot,
      manifestJson: JSON.stringify(manifest),
      sourceJson: JSON.stringify(sourceFor(manifest)),
      declaredPublisher: manifest.publisher,
      declaredLicense,
      approvalJson: JSON.stringify(approvalFor(manifest)),
      json: true,
      fs,
    });
    expect(applied.exitCode).toBe(0);
    expect(JSON.parse(applied.stdout).status).toBe("applied");
    expect(await fs.exists(`${projectRoot}/.aif/extension-lock.json`)).toBe(
      true,
    );
  });
});
