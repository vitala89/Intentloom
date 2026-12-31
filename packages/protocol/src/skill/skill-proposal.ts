import { ProtocolValidationError } from "../protocol-validation-error.js";
import {
  isObject,
  stringArray,
  stringValue,
} from "../protocol-value/protocol-value.js";
import type { TrustClass } from "../lifecycle/lifecycle-contracts.js";

export type SkillProposalState =
  | "proposed"
  | "under-review"
  | "approved"
  | "rejected"
  | "active"
  | "deprecated"
  | "archived"
  | "superseded"
  | "rolled-back";

export interface SkillProposal {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly state: SkillProposalState;
  readonly sourceTaskIds: readonly string[];
  readonly observedPattern: string;
  readonly confidence: number;
  readonly uncertainty: string;
  readonly requestedCapabilities: readonly string[];
  readonly supportedProfiles: readonly string[];
  readonly validationExpectations: readonly string[];
  readonly privacyImpact: string;
  readonly licenseNotice?: string;
  readonly trustClass: TrustClass;
  readonly content: string;
  readonly approvalEvidence?: string;
  readonly previousVersion?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

function requireSkillProposalObject(
  value: unknown,
): asserts value is Record<string, unknown> {
  if (!isObject(value))
    throw new ProtocolValidationError(
      -32602,
      "skill proposal must be an object",
    );
}

function requireSkillProposalSchemaVersion(
  value: Record<string, unknown>,
): void {
  if (value.schemaVersion !== "1")
    throw new ProtocolValidationError(
      -32602,
      "unsupported skill proposal schema version",
    );
}

const skillProposalStates: readonly SkillProposalState[] = [
  "proposed",
  "under-review",
  "approved",
  "rejected",
  "active",
  "deprecated",
  "archived",
  "superseded",
  "rolled-back",
];

function isSkillProposalState(value: string): value is SkillProposalState {
  return (skillProposalStates as readonly string[]).includes(value);
}

function readSkillProposalState(
  value: Record<string, unknown>,
): SkillProposalState {
  const state = stringValue(value.state, "state");
  if (!isSkillProposalState(state))
    throw new ProtocolValidationError(-32602, `invalid state: ${state}`);
  return state;
}

function readSkillProposalTrustClass(
  value: Record<string, unknown>,
): TrustClass {
  const trustClass = stringValue(value.trustClass, "trustClass");
  if (
    ![
      "canonical-policy",
      "verified-evidence",
      "user-supplied",
      "agent-generated",
    ].includes(trustClass)
  )
    throw new ProtocolValidationError(-32602, "invalid trustClass");
  return trustClass as TrustClass;
}

function readSkillProposalConfidence(value: Record<string, unknown>): number {
  return typeof value.confidence === "number" ? value.confidence : 0.5;
}

export function validateSkillProposal(value: unknown): SkillProposal {
  requireSkillProposalObject(value);
  requireSkillProposalSchemaVersion(value);
  const state = readSkillProposalState(value);
  const trustClass = readSkillProposalTrustClass(value);
  const confidence = readSkillProposalConfidence(value);

  return {
    schemaVersion: "1",
    id: stringValue(value.id, "id"),
    name: stringValue(value.name, "name"),
    version: stringValue(value.version, "version"),
    state,
    sourceTaskIds: stringArray(value.sourceTaskIds, "sourceTaskIds"),
    observedPattern: stringValue(value.observedPattern, "observedPattern"),
    confidence,
    uncertainty: stringValue(value.uncertainty, "uncertainty"),
    requestedCapabilities: stringArray(
      value.requestedCapabilities,
      "requestedCapabilities",
    ),
    supportedProfiles: stringArray(
      value.supportedProfiles,
      "supportedProfiles",
    ),
    validationExpectations: stringArray(
      value.validationExpectations,
      "validationExpectations",
    ),
    privacyImpact: stringValue(value.privacyImpact, "privacyImpact"),
    ...(typeof value.licenseNotice === "string" &&
    value.licenseNotice.length > 0
      ? { licenseNotice: value.licenseNotice }
      : {}),
    trustClass,
    content: stringValue(value.content, "content"),
    ...(typeof value.approvalEvidence === "string" &&
    value.approvalEvidence.length > 0
      ? { approvalEvidence: value.approvalEvidence }
      : {}),
    ...(typeof value.previousVersion === "string" &&
    value.previousVersion.length > 0
      ? { previousVersion: value.previousVersion }
      : {}),
    createdAt: stringValue(value.createdAt, "createdAt"),
    updatedAt: stringValue(value.updatedAt, "updatedAt"),
  };
}

export interface SkillMutationPlan {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly action: "approve" | "activate" | "deprecate" | "rollback";
  readonly proposalId: string;
  readonly targetState: SkillProposalState;
  readonly approvalEvidence?: string;
  readonly checksum: string;
  readonly createdAt: string;
}

export function validateSkillMutationPlan(value: unknown): SkillMutationPlan {
  if (!isObject(value))
    throw new ProtocolValidationError(
      -32602,
      "skill mutation plan must be an object",
    );
  if (value.schemaVersion !== "1")
    throw new ProtocolValidationError(
      -32602,
      "unsupported skill mutation plan schema version",
    );

  const action = stringValue(value.action, "action");
  const validActions = ["approve", "activate", "deprecate", "rollback"];
  if (!validActions.includes(action))
    throw new ProtocolValidationError(-32602, `invalid action: ${action}`);

  const targetState = stringValue(value.targetState, "targetState");
  if (!isSkillProposalState(targetState))
    throw new ProtocolValidationError(
      -32602,
      `invalid targetState: ${targetState}`,
    );

  return {
    schemaVersion: "1",
    id: stringValue(value.id, "id"),
    action: action as SkillMutationPlan["action"],
    proposalId: stringValue(value.proposalId, "proposalId"),
    targetState,
    ...(typeof value.approvalEvidence === "string" &&
    value.approvalEvidence.length > 0
      ? { approvalEvidence: value.approvalEvidence }
      : {}),
    checksum: stringValue(value.checksum, "checksum"),
    createdAt: stringValue(value.createdAt, "createdAt"),
  };
}
