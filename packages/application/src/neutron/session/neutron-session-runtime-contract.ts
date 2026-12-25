import type { AgentRoleCapabilities } from "@intentloom/protocol";
import type { NeutronTaskNode } from "@intentloom/protocol/neutron-runtime";
import type {
  NeutronMutationReviewGetResult,
  NeutronMutationReviewListResult,
} from "@intentloom/protocol/neutron-mutation-review-view";
import type { NeutronSessionViewmodel } from "@intentloom/protocol/neutron-session";
import type { FileSystem } from "../../index.js";
import type { ModelAdapter } from "../../model-adapter.js";
import type { IssueNeutronMutationApprovalResult } from "../mutation/approval/neutron-mutation-approval-issue.js";
import type { NeutronMutationApproveAndApplyResult } from "@intentloom/protocol/neutron-mutation-approve-apply-result";
import type { NeutronMutationStatusQuery } from "@intentloom/protocol/neutron-mutation-status-rpc";
import type { NeutronMutationStatusResult } from "@intentloom/protocol/neutron-mutation-status-result";
import type { NeutronMutationVerificationRetryQuery } from "@intentloom/protocol/neutron-mutation-verification-retry-rpc";
import type { NeutronMutationVerificationRetryResult } from "@intentloom/protocol/neutron-mutation-verification-retry-result";
import type { NeutronHostDurableState } from "./neutron-host-durable-state.js";

export interface NeutronSessionRuntimeOptions {
  readonly createAdapter: () => ModelAdapter | null;
  readonly fs?: FileSystem;
  readonly fingerprintProject?: (root: string) => Promise<string>;
  readonly now?: () => Date;
  readonly randomId?: () => string;
  readonly capabilities?: AgentRoleCapabilities;
  readonly sessionProposalCapabilities?: readonly string[];
  readonly profileProposalCapabilities?: readonly string[];
  readonly capabilityCeiling?: readonly string[];
  /**
   * Host-controlled Slice 3.1 durable mutation-state directory.
   * Never renderer-, model-, or project-supplied.
   */
  readonly durableStateDirectory?: string;
}

export interface NeutronSessionRuntime {
  create(input: {
    readonly root: string;
    readonly projectId?: string;
  }): Promise<NeutronSessionViewmodel>;
  get(input: {
    readonly root: string;
    readonly sessionId: string;
    readonly projectId: string;
  }): NeutronSessionViewmodel;
  cancel(input: {
    readonly root: string;
    readonly sessionId: string;
    readonly projectId: string;
  }): Promise<NeutronSessionViewmodel>;
  executeTurn(input: {
    readonly root: string;
    readonly sessionId: string;
    readonly projectId: string;
    readonly prompt: string;
  }): Promise<NeutronSessionViewmodel>;
  getGraph(input: {
    readonly root: string;
    readonly sessionId: string;
    readonly projectId: string;
    readonly graphId?: string;
  }): Promise<NeutronSessionViewmodel>;
  executeGraph(input: {
    readonly root: string;
    readonly sessionId: string;
    readonly projectId: string;
    readonly nodes: readonly NeutronTaskNode[];
    readonly graphId?: string;
    readonly maxConcurrency?: number;
  }): Promise<NeutronSessionViewmodel>;
  cancelGraph(input: {
    readonly root: string;
    readonly sessionId: string;
    readonly projectId: string;
    readonly graphId?: string;
  }): Promise<NeutronSessionViewmodel>;
  listMutationReviews(input: {
    readonly root: string;
    readonly sessionId: string;
    readonly projectId: string;
    readonly graphId?: string;
  }): Promise<NeutronMutationReviewListResult>;
  getMutationReview(input: {
    readonly root: string;
    readonly sessionId: string;
    readonly projectId: string;
    readonly proposalId: string;
    readonly graphId?: string;
  }): Promise<NeutronMutationReviewGetResult>;
  /**
   * In-process host approval issuance. Not an RPC. The approval token stays
   * inside this process.
   */
  issueMutationApproval(
    intent: unknown,
  ): Promise<IssueNeutronMutationApprovalResult>;
  /**
   * Combined host Approve & Apply. Not a public approval RPC. The approval
   * token stays inside this process.
   */
  approveAndApplyNeutronMutation(
    intent: unknown,
  ): Promise<NeutronMutationApproveAndApplyResult>;
  /**
   * Read-only recovery of durable mutation truth. Not approval and not Apply.
   */
  getNeutronMutationStatus(
    query: NeutronMutationStatusQuery,
    signal?: AbortSignal,
  ): Promise<NeutronMutationStatusResult>;
  /**
   * Verification-only recovery for an already applied transaction.
   * Updates durable verification metadata. Does not approve or Apply.
   */
  retryNeutronMutationVerification(
    query: NeutronMutationVerificationRetryQuery,
    signal?: AbortSignal,
  ): Promise<NeutronMutationVerificationRetryResult>;
  /**
   * Host-only durable mutation-state configuration. Not an RPC and not part
   * of session viewmodels.
   */
  hostDurableState(): NeutronHostDurableState | undefined;
  clear(): void;
}
