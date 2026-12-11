import type { PROTOCOL_VERSION } from "../../../jsonrpc.js";

export const NEUTRON_MUTATION_UNDO_EXECUTION_SCHEMA_URN =
  "urn:intentloom:schema:neutron-mutation-undo-execution:1" as const;

export const NEUTRON_MUTATION_UNDO_EXECUTION_OUTCOMES = [
  "undone",
  "replay",
  "already-undone",
  "in-flight",
  "intent-rejected",
  "project-locked",
  "transaction-failed",
  "failed-before-write",
  "not-applied",
  "transaction-not-found",
  "transaction-mismatch",
  "stale-current-state",
  "reconciliation-required",
  "undo-source-unavailable",
  "integrity-failure",
  "unsupported-transaction",
] as const;

export type NeutronMutationUndoExecutionOutcome =
  (typeof NEUTRON_MUTATION_UNDO_EXECUTION_OUTCOMES)[number];

export const NEUTRON_MUTATION_UNDO_EXECUTION_VERIFICATIONS = [
  "pending",
  "not-run",
] as const;

export type NeutronMutationUndoExecutionVerification =
  (typeof NEUTRON_MUTATION_UNDO_EXECUTION_VERIFICATIONS)[number];

export interface NeutronMutationUndoExecutionPath {
  readonly path: string;
  readonly effect: "remove-created" | "restore-updated";
}

/**
 * Public Undo execution fact. `verified` is literal false: U3 does not
 * perform U4 independent verification. The result carries no bytes, tokens,
 * or snapshot locations.
 */
export interface NeutronMutationUndoExecutionResult {
  readonly schemaVersion: typeof NEUTRON_MUTATION_UNDO_EXECUTION_SCHEMA_URN;
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly outcome: NeutronMutationUndoExecutionOutcome;
  readonly proposalId: string;
  readonly transactionId: string;
  readonly undoTransactionId?: string;
  readonly undone: boolean;
  readonly verified: false;
  readonly verification: NeutronMutationUndoExecutionVerification;
  readonly historicalApplied: boolean;
  readonly reconciliationRequired: boolean;
  readonly affectedPathCount: number;
  readonly createdPathCount: number;
  readonly updatedPathCount: number;
  readonly unchangedPathCount: number;
  readonly paths?: readonly NeutronMutationUndoExecutionPath[];
}

export interface NeutronMutationUndoExecutionBody {
  readonly outcome: NeutronMutationUndoExecutionOutcome;
  readonly proposalId: string;
  readonly transactionId: string;
  readonly undoTransactionId?: string;
  readonly undone: boolean;
  readonly verification: NeutronMutationUndoExecutionVerification;
  readonly historicalApplied: boolean;
  readonly reconciliationRequired: boolean;
  readonly affectedPathCount: number;
  readonly createdPathCount: number;
  readonly updatedPathCount: number;
  readonly unchangedPathCount: number;
  readonly paths?: readonly NeutronMutationUndoExecutionPath[];
}
