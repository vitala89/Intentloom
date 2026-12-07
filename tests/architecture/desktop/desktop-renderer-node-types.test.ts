import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const tscBin = join("node_modules", "typescript", "bin", "tsc");
const fixtureConfig = join(
  "tests",
  "fixtures",
  "desktop",
  "renderer-node-types",
  "tsconfig.json",
);

interface CommandFailure {
  status?: number;
  stdout?: string;
  stderr?: string;
}

interface CommandResult {
  status: number;
  output: string;
}

function isCommandFailure(error: unknown): error is CommandFailure {
  return typeof error === "object" && error !== null && "status" in error;
}

function runTsc(args: readonly string[]): CommandResult {
  try {
    return {
      status: 0,
      output: execFileSync(process.execPath, [tscBin, ...args], {
        encoding: "utf8",
      }),
    };
  } catch (error) {
    if (!isCommandFailure(error)) throw error;
    return {
      status: error.status ?? 1,
      output: `${error.stdout ?? ""}\n${error.stderr ?? ""}`,
    };
  }
}

describe("desktop renderer Node types", () => {
  it("splits renderer and Vite config projects", () => {
    const solution = JSON.parse(
      readFileSync("apps/desktop/tsconfig.json", "utf8"),
    );
    const app = JSON.parse(
      readFileSync("apps/desktop/tsconfig.app.json", "utf8"),
    );
    const node = JSON.parse(
      readFileSync("apps/desktop/tsconfig.node.json", "utf8"),
    );
    const fixture = JSON.parse(readFileSync(fixtureConfig, "utf8"));

    expect(solution.files).toEqual([]);
    expect(solution.references).toEqual([
      { path: "./tsconfig.app.json" },
      { path: "./tsconfig.node.json" },
    ]);
    expect(app.compilerOptions.types).toEqual(["vite/client"]);
    expect(app.compilerOptions.lib).toEqual(["ES2022", "DOM"]);
    expect(app.include).toEqual(["src"]);
    expect(app.references).toEqual([{ path: "../../packages/protocol" }]);
    expect(node.include).toEqual(["vite.config.ts"]);
    expect(node.compilerOptions.types).toEqual(["node"]);
    expect(fixture.extends).toBe("../../../../apps/desktop/tsconfig.app.json");
    expect(fixture.compilerOptions.types).toBeUndefined();
    expect(fixture.include).toEqual([
      "renderer-dom-global.ts",
      "renderer-node-global.ts",
    ]);
  });

  it("rejects a renderer file that uses process", () => {
    const checked = runTsc([
      "-p",
      fixtureConfig,
      "--pretty",
      "false",
      "--noEmit",
    ]);
    const listed = runTsc(["-p", fixtureConfig, "--listFilesOnly"]);

    expect(checked.status).not.toBe(0);
    expect(checked.output).toMatch(
      /renderer-node-global\.ts\(\d+,\d+\): error TS2591: Cannot find name 'process'\./,
    );
    expect(checked.output).not.toContain("renderer-dom-global.ts");
    expect(listed.status).toBe(0);
    expect(listed.output).toContain(
      "tests/fixtures/desktop/renderer-node-types/renderer-dom-global.ts",
    );
    expect(listed.output).toContain("vite/client.d.ts");
    expect(listed.output).not.toMatch(/\/@types\/node\//);
  });
});
