import { mkdtemp, cp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createMemoryFileSystem,
  initProject,
} from "../packages/application/src/index.js";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const validSkill =
  "---\nname: project-skill\ndescription: Project skill used for characterization.\n---\n# project-skill\n";

async function invoke(
  args: readonly string[],
  fileSystem = createMemoryFileSystem({ "/project/README.md": "project\n" }),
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
  return { exitCode, stdout, stderr, fileSystem };
}

async function initialized() {
  const fs = createMemoryFileSystem({ "/project/README.md": "project\n" });
  await initProject(
    { root: "/project", profile: "generic", adapters: ["codex"], catalogRoot },
    fs,
  );
  return fs;
}

describe("doctor command characterization", () => {
  it("validates skills under skills and ignores project-owned provider skills", async () => {
    const fs = await initialized();
    await fs.write("/project/skills/broken/SKILL.md", "# not a skill\n");
    await fs.write(
      "/project/.claude/skills/project-owned/SKILL.md",
      "# Project-owned skill\n",
    );
    const result = await invoke(["doctor", "--root", "/project", "--json"], fs);
    const report = JSON.parse(result.stdout.join("\n")) as {
      findings: Array<{ path: string; category: string }>;
    };
    expect(result.exitCode).toBe(3);
    expect(result.stderr).toEqual([]);
    expect(
      report.findings.some(
        (finding) =>
          finding.category === "schema" &&
          finding.path === "skills/broken/SKILL.md",
      ),
    ).toBe(true);
    expect(
      report.findings.some(
        (finding) => finding.path === ".claude/skills/project-owned/SKILL.md",
      ),
    ).toBe(false);
  });

  it("validates aif-owned generated skills outside skills", async () => {
    const fs = await initialized();
    const sourceMap = JSON.parse(
      await fs.read("/project/.aif/source-map.json"),
    );
    sourceMap.files.push({
      path: ".codex/skills/generated/SKILL.md",
      checksum: "a".repeat(64),
      sources: ["skills/project-skill/SKILL.md"],
      ownership: "aif-owned-generated",
    });
    await fs.write(
      "/project/.aif/source-map.json",
      `${JSON.stringify(sourceMap)}\n`,
    );
    await fs.write(
      "/project/.codex/skills/generated/SKILL.md",
      "# generated skill\n",
    );
    const result = await invoke(["doctor", "--root", "/project", "--json"], fs);
    const report = JSON.parse(result.stdout.join("\n")) as {
      findings: Array<{ path: string; category: string }>;
    };
    expect(
      report.findings.some(
        (finding) =>
          finding.category === "schema" &&
          finding.path === ".codex/skills/generated/SKILL.md",
      ),
    ).toBe(true);
  });

  it("skips ignored scan paths when discovering skills", async () => {
    const fs = await initialized();
    await fs.write(
      "/project/node_modules/pkg/skills/hidden/SKILL.md",
      "# hidden\n",
    );
    const result = await invoke(["doctor", "--root", "/project", "--json"], fs);
    const report = JSON.parse(result.stdout.join("\n")) as {
      findings: Array<{ path: string }>;
    };
    expect(result.exitCode).toBe(0);
    expect(
      report.findings.some((finding) =>
        finding.path.includes("node_modules/pkg/skills/hidden/SKILL.md"),
      ),
    ).toBe(false);
  });

  it("keeps malformed source-map skill discovery from hiding metadata diagnostics", async () => {
    const fs = await initialized();
    await fs.write(
      "/project/.aif/source-map.json",
      "{ malformed private bytes",
    );
    const result = await invoke(["doctor", "--root", "/project", "--json"], fs);
    expect(result.exitCode).toBe(3);
    expect(result.stdout.join("\n")).not.toContain("private bytes");
    expect(JSON.parse(result.stdout.join("\n")).findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "json-malformed",
          path: ".aif/source-map.json",
        }),
      ]),
    );
  });

  it("lets an explicit profile override stored configuration", async () => {
    const fs = await initialized();
    const stored = await invoke(["doctor", "--root", "/project", "--json"], fs);
    const overridden = await invoke(
      ["doctor", "--root", "/project", "--profile", "typescript", "--json"],
      fs,
    );
    const storedReport = JSON.parse(stored.stdout.join("\n")) as {
      findings: Array<{ profile: string | null }>;
    };
    const overrideReport = JSON.parse(overridden.stdout.join("\n")) as {
      findings: Array<{ profile: string | null; code: string }>;
    };
    expect(
      storedReport.findings.some((finding) => finding.profile === "generic"),
    ).toBe(true);
    expect(
      overrideReport.findings.some(
        (finding) => finding.profile === "typescript",
      ),
    ).toBe(true);
    expect(
      storedReport.findings.some((finding) => finding.profile === "typescript"),
    ).toBe(false);
  });

  it("lets explicit adapters override stored configuration", async () => {
    const fs = await initialized();
    const result = await invoke(
      ["doctor", "--root", "/project", "--adapters", "claude", "--json"],
      fs,
    );
    const report = JSON.parse(result.stdout.join("\n")) as {
      findings: Array<{ adapter: string | null }>;
    };
    expect(
      report.findings.some((finding) => finding.adapter === "claude"),
    ).toBe(true);
    expect(
      report.findings.every((finding) =>
        [null, "claude"].includes(finding.adapter),
      ),
    ).toBe(true);
  });

  it("does not load stored configuration when config validation failed", async () => {
    const fs = await initialized();
    await fs.write(
      "/project/.aif/config.yaml",
      "profile: typescript\nadapters: [claude]\nprivate: [\n",
    );
    const result = await invoke(["doctor", "--root", "/project", "--json"], fs);
    const report = JSON.parse(result.stdout.join("\n")) as {
      findings: Array<{ adapter: string | null; profile: string | null }>;
    };
    expect(result.exitCode).toBe(3);
    expect(result.stdout.join("\n")).not.toContain("private");
    expect(
      report.findings.every((finding) =>
        [null, "codex"].includes(finding.adapter),
      ),
    ).toBe(true);
  });

  it("writes doctor JSON schema catalog failures to stdout", async () => {
    const root = await mkdtemp(join(tmpdir(), "intentloom-doctor-catalog-"));
    await cp(resolve("catalog"), join(root, "catalog"), { recursive: true });
    await cp(resolve("profiles"), join(root, "profiles"), { recursive: true });
    const schemaPath = join(root, "catalog/schemas/aif-config.schema.json");
    const schema = JSON.parse(await readFile(schemaPath, "utf8"));
    schema.properties.profile = { $ref: "#/$defs/missing" };
    await writeFile(schemaPath, JSON.stringify(schema), "utf8");
    const stdout: string[] = [];
    const stderr: string[] = [];
    const exitCode = await runCli(
      ["doctor", "--root", ".", "--json"],
      { catalogRoot: join(root, "catalog") },
      {
        stdout: (message) => stdout.push(message),
        stderr: (message) => stderr.push(message),
      },
    );
    expect(exitCode).toBe(3);
    expect(stderr).toEqual([]);
    expect(stdout).toEqual([
      JSON.stringify(
        {
          status: "invalid",
          errorCode: "schema-catalog-invalid",
          schemaFile: "aif-config.schema.json",
        },
        null,
        2,
      ),
    ]);
  });

  it("maps a missing project listing failure to stderr and exit 2", async () => {
    const fs = createMemoryFileSystem({});
    const originalList = fs.list.bind(fs);
    fs.list = async (path: string) => {
      if (path === "/missing") throw new Error("project listing failed");
      return originalList(path);
    };
    const result = await invoke(["doctor", "--root", "/missing"], fs);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr).toEqual(["project listing failed"]);
  });

  it("accepts a valid skills document without schema findings", async () => {
    const fs = await initialized();
    await fs.write("/project/skills/project-skill/SKILL.md", validSkill);
    const result = await invoke(["doctor", "--root", "/project", "--json"], fs);
    const report = JSON.parse(result.stdout.join("\n")) as {
      findings: Array<{ path: string; category: string }>;
    };
    expect(
      report.findings.some(
        (finding) =>
          finding.category === "schema" &&
          finding.path === "skills/project-skill/SKILL.md",
      ),
    ).toBe(false);
  });
});
