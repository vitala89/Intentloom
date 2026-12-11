import type {
  NeutronMutationApplyFailureCode,
  NeutronMutationApplyStatus,
  NeutronMutationTransactionState,
} from "../apply/neutron-mutation-apply.js";
import type { PROTOCOL_VERSION } from "../../../jsonrpc.js";
import type { NEUTRON_MUTATION_STATUS_SCHEMA_URN } from "./neutron-mutation-status-rpc.js";
import type { NeutronMutationVerificationStatus } from "../verification/neutron-mutation-verification.js";

export const NEUTRON_MUTATION_STATUS_OUTCOMES = [
  "unknown",
  "recorded",
  "root-mismatch",
  "project-mismatch",
  "session-mismatch",
  "graph-mismatch",
  "transaction-mismatch",
  "durable-state-unavailable",
] as const;
export type NeutronMutationStatusOutcome =
  (typeof NEUTRON_MUTATION_STATUS_OUTCOMES)[number];

export interface NeutronMutationStatusResult {
  readonly schemaVersion: typeof NEUTRON_MUTATION_STATUS_SCHEMA_URN;
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly outcome: NeutronMutationStatusOutcome;
  readonly proposalId: string;
  readonly applied?: boolean;
  readonly transactionState?: NeutronMutationTransactionState;
  readonly status?: NeutronMutationApplyStatus;
  readonly verificationStatus?: NeutronMutationVerificationStatus;
  readonly reconciliationRequired?: boolean;
  readonly failureCode?: NeutronMutationApplyFailureCode;
  readonly transactionId?: string;
  readonly approvalId?: string;
  readonly reviewArtifactDigest?: string;
  readonly planDigest?: string;
  readonly changedPaths?: readonly string[];
  readonly diagnostics?: readonly string[];
}
