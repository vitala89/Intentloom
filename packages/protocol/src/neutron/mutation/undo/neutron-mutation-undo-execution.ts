import { PROTOCOL_VERSION } from "../../../jsonrpc.js";
import { ProtocolValidationError } from "../../../protocol-validation-error.js";
import {
  assertUndoExecutionSchema,
  assertUndoExecutionShape,
  assembleValidatedUndoExecution,
  rejectForbiddenUndoExecutionKeys,
  undoExecutionOutcome,
  undoExecutionVerification,
  validateUndoExecutionPaths,
} from "./neutron-mutation-undo-execution-check.js";

import {
  NEUTRON_MUTATION_UNDO_EXECUTION_SCHEMA_URN,
  type NeutronMutationUndoExecutionBody,
  type NeutronMutationUndoExecutionResult,
} from "./neutron-mutation-undo-contracts.js";

export * from "./neutron-mutation-undo-contracts.js";

export function assembleNeutronMutationUndoExecutionResult(
  body: NeutronMutationUndoExecutionBody,
): NeutronMutationUndoExecutionResult {
  return validateNeutronMutationUndoExecutionResult({
    schemaVersion: NEUTRON_MUTATION_UNDO_EXECUTION_SCHEMA_URN,
    protocolVersion: PROTOCOL_VERSION,
    ...body,
    verified: false,
  });
}

export function validateNeutronMutationUndoExecutionResult(
  value: unknown,
): NeutronMutationUndoExecutionResult {
  const result = objectRecord(value);
  rejectForbiddenUndoExecutionKeys(result);
  assertUndoExecutionSchema(result);
  if (result.verified !== false) {
    throw new ProtocolValidationError(
      -32602,
      "undo execution cannot claim verification",
    );
  }
  const outcome = undoExecutionOutcome(result.outcome);
  const undone = result.undone === true;
  const verification = undoExecutionVerification(result.verification);
  const paths =
    result.paths === undefined
      ? undefined
      : validateUndoExecutionPaths(result.paths);
  assertUndoExecutionShape(outcome, undone, verification, paths);
  if (
    result.reconciliationRequired !==
    (outcome === "reconciliation-required")
  ) {
    throw new ProtocolValidationError(
      -32602,
      "undo reconciliation flag does not match the outcome",
    );
  }
  return assembleValidatedUndoExecution(
    result,
    outcome,
    undone,
    verification,
    paths,
  );
}

function objectRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ProtocolValidationError(
      -32602,
      "undo execution result must be an object",
    );
  }
  return value as Record<string, unknown>;
}
