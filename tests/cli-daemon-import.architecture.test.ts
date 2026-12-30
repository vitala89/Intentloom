import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  collectDependencyReport,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";

const doctorCommand = "packages/cli/src/commands/doctor/doctor-command.ts";
const doctorDaemonCommand =
  "packages/cli/src/commands/doctor/doctor-daemon-command.ts";

describe("CLI daemon import boundary", () => {
  it("imports the daemon client by package specifier", () => {
    const source = readFileSync(doctorDaemonCommand, "utf8");
    expect(source).toContain('from "@intentloom/daemon"');
    expect(source).not.toMatch(/from ["'][^"']*daemon\/src\//u);
    expect(readFileSync(doctorCommand, "utf8")).not.toContain(
      "@intentloom/daemon",
    );
  });

  it("allows the daemon package specifier from CLI source", () => {
    const report = collectDependencyReport({
      [doctorDaemonCommand]:
        'import { requestDaemonDoctor } from "@intentloom/daemon";',
      "packages/daemon/src/index.ts":
        "export async function requestDaemonDoctor() {}",
    });

    expect(report.layerViolations).toEqual([]);
  });

  it("rejects a CLI relative import into daemon source", () => {
    const report = collectDependencyReport({
      [doctorDaemonCommand]:
        'import { requestDaemonDoctor } from "../../../../daemon/src/index.js";',
      "packages/daemon/src/index.ts":
        "export async function requestDaemonDoctor() {}",
    });

    expect(report.layerViolations).toEqual([
      `cli-daemon-source-import: ${doctorDaemonCommand} -> ../../../../daemon/src/index.js`,
    ]);
  });

  it("keeps tracked CLI sources free of relative daemon source imports", () => {
    const report = collectDependencyReport(loadTrackedSources());
    expect(
      report.layerViolations.filter((violation) =>
        violation.startsWith("cli-daemon-source-import:"),
      ),
    ).toEqual([]);
  });
});
