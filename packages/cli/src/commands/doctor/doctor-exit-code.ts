import type { DoctorPlan } from "@intentloom/application";

export function doctorExitCode(report: DoctorPlan): 0 | 3 {
  return report.findings.some((finding) => finding.severity === "error")
    ? 3
    : 0;
}
