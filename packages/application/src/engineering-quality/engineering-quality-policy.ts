import type { EngineeringQualityPolicy } from "@intentloom/protocol";
import { QUALITY_POLICY_SCHEMA_URN } from "@intentloom/protocol";
import { validateEngineeringQualityPolicy } from "@intentloom/validator";

export function getEffectiveEngineeringQualityPolicy(): EngineeringQualityPolicy {
  return validateEngineeringQualityPolicy({
    schemaVersion: QUALITY_POLICY_SCHEMA_URN,
    policyId: "balanced",
    name: "balanced",
    profileName: "balanced",
    version: "1.0.0",
    defaultRules: [],
  });
}
