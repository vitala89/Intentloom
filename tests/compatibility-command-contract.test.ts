import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  compareCommandAndConfigurationContract,
  extractVerificationScripts,
  extractWorkflowCommandContract,
} from "../scripts/compatibility-command-contract.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const workflowYaml = readFileSync(
  `${repoRoot}/.github/workflows/compatibility.yml`,
  "utf8",
);
const packageJson = readFileSync(`${repoRoot}/package.json`, "utf8");

function configFiles() {
  return {
    "pnpm-lock.yaml": readFileSync(`${repoRoot}/pnpm-lock.yaml`, "utf8"),
    "vitest.config.ts": readFileSync(`${repoRoot}/vitest.config.ts`, "utf8"),
    "scripts/vitest-projects.mjs": readFileSync(
      `${repoRoot}/scripts/vitest-projects.mjs`,
      "utf8",
    ),
    "scripts/workspace-source-aliases.mjs": readFileSync(
      `${repoRoot}/scripts/workspace-source-aliases.mjs`,
      "utf8",
    ),
    "scripts/coverage-thresholds.json": readFileSync(
      `${repoRoot}/scripts/coverage-thresholds.json`,
      "utf8",
    ),
  };
}

function compare(overrides: Record<string, unknown> = {}) {
  const files = configFiles();
  return compareCommandAndConfigurationContract({
    trustedWorkflowYaml: workflowYaml,
    testedWorkflowYaml: workflowYaml,
    trustedPackageJson: packageJson,
    testedPackageJson: packageJson,
    trustedConfigFiles: files,
    testedConfigFiles: files,
    ...overrides,
  });
}

describe("extractWorkflowCommandContract", () => {
  it("extracts the six required Compatibility jobs from the trusted workflow", () => {
    const extracted = extractWorkflowCommandContract(workflowYaml);
    expect(extracted.ok).toBe(true);
    expect([...extracted.byName.keys()].toSorted()).toEqual(
      [
        "macos-latest / Node 22",
        "macos-latest / Node 24",
        "ubuntu-latest / Node 22",
        "ubuntu-latest / Node 24",
        "windows-latest / Node 22",
        "windows-latest / Node 24",
      ].toSorted(),
    );
  });

  it("fails closed when workflow YAML is missing or unreadable", () => {
    expect(extractWorkflowCommandContract("").ok).toBe(false);
    expect(extractWorkflowCommandContract(":::").ok).toBe(false);
  });
});

describe("compareCommandAndConfigurationContract", () => {
  it("accepts the current default-branch verification contract", () => {
    expect(compare().ok).toBe(true);
  });

  it("rejects continue-on-error on a preserved test step", () => {
    const weakened = workflowYaml.replace(
      "      - name: Test\n        if: matrix.os != 'ubuntu-latest' || matrix.node != 22\n        run: pnpm test",
      "      - name: Test\n        if: matrix.os != 'ubuntu-latest' || matrix.node != 22\n        continue-on-error: true\n        run: pnpm test",
    );
    expect(compare({ testedWorkflowYaml: weakened }).ok).toBe(false);
  });

  it("rejects a no-op test command that preserves job and step names", () => {
    const weakened = workflowYaml.replace(
      "        run: pnpm test\n",
      "        run: true\n",
    );
    const result = compare({ testedWorkflowYaml: weakened });
    expect(result.ok).toBe(false);
    expect(
      result.errors.some((error) => error.includes("workflow content")),
    ).toBe(true);
  });

  it("rejects a workflow comment that selective field comparison would ignore", () => {
    const altered = `${workflowYaml}\n# shadow-only comment\n`;
    const result = compare({ testedWorkflowYaml: altered });
    expect(result.ok).toBe(false);
    expect(
      result.errors.some((error) => error.includes("workflow content")),
    ).toBe(true);
  });

  it("rejects a workflow-level permissions change outside required job fields", () => {
    const altered = workflowYaml.replace(
      "permissions:\n  contents: read\n",
      "permissions:\n  contents: write\n",
    );
    expect(compare({ testedWorkflowYaml: altered }).ok).toBe(false);
  });

  it("rejects a package.json test script replaced with a no-op", () => {
    const weakened = packageJson.replace(
      '"test": "vitest run"',
      '"test": "true"',
    );
    const result = compare({ testedPackageJson: weakened });
    expect(result.ok).toBe(false);
    expect(result.errors).toContain("verification script mismatch: test");
  });

  it("rejects a coverage script replaced with exit 0", () => {
    const weakened = packageJson.replace(
      '"test:coverage": "vitest run --coverage"',
      '"test:coverage": "exit 0"',
    );
    expect(compare({ testedPackageJson: weakened }).ok).toBe(false);
  });

  it("fails closed when a verification config blob cannot be read", () => {
    const files = configFiles();
    const result = compare({
      testedConfigFiles: { ...files, "pnpm-lock.yaml": null },
    });
    expect(result.ok).toBe(false);
    expect(
      result.errors.some((error) => error.includes("pnpm-lock.yaml")),
    ).toBe(true);
  });
});

describe("extractVerificationScripts", () => {
  it("requires the Compatibility verification scripts", () => {
    const extracted = extractVerificationScripts(packageJson);
    expect(extracted.ok).toBe(true);
    expect(extracted.scripts.test).toBe("vitest run");
    expect(extracted.scripts["test:coverage"]).toBe("vitest run --coverage");
  });
});
