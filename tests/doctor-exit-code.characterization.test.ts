import { describe, expect, it } from "vitest";
import type { DoctorPlan } from "../packages/application/src/index.js";
import { doctorExitCode } from "../packages/cli/src/commands/doctor/doctor-exit-code.js";

function report(
  severities: ReadonlyArray<"error" | "warning" | "info">,
): DoctorPlan {
  return {
    findings: severities.map((severity) => ({ severity })),
  } as DoctorPlan;
}

describe("doctorExitCode characterization", () => {
  it.each([
    { severities: [], exitCode: 0 },
    { severities: ["info"], exitCode: 0 },
    { severities: ["warning"], exitCode: 0 },
    { severities: ["info", "warning"], exitCode: 0 },
    { severities: ["error"], exitCode: 3 },
    { severities: ["warning", "error"], exitCode: 3 },
    { severities: ["info", "warning", "error"], exitCode: 3 },
  ] as const)("maps $severities to $exitCode", ({ severities, exitCode }) => {
    expect(doctorExitCode(report(severities))).toBe(exitCode);
  });
});
