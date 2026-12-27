import type { RequestId } from "../jsonrpc.js";
import { parseFoundationScaffoldDaemonRequest } from "../foundation/foundation-scaffold-daemon-rpc.js";
import type { FoundationScaffoldDaemonRequest } from "../foundation/foundation-scaffold-daemon-rpc.js";
import { parseExistingProjectDaemonRequest } from "./existing-project-daemon-rpc.js";
import type { ExistingProjectWorkspacePrepareRequest } from "./existing-project-daemon-rpc.js";
import { parseExistingProjectAdoptionPlanRequest } from "../adoption/adoption-plan-daemon-rpc.js";
import type { ExistingProjectAdoptionPlanRequest } from "../adoption/adoption-plan-daemon-rpc.js";
import { parseExistingProjectAdoptionDecisionsRequest } from "../adoption/adoption-decision-daemon-rpc.js";
import type { ExistingProjectAdoptionDecisionsRequest } from "../adoption/adoption-decision-daemon-rpc.js";
import {
  parseExistingProjectAdoptionPrepareRequest,
  parseExistingProjectAdoptionRevalidateRequest,
} from "../adoption/adoption-prepared-plan-daemon-rpc.js";
import type {
  ExistingProjectAdoptionPrepareRequest,
  ExistingProjectAdoptionRevalidateRequest,
} from "../adoption/adoption-prepared-plan-daemon-rpc.js";
import { parseExistingProjectAdoptionApproveRequest } from "../adoption/adoption-approval-daemon-rpc.js";
import type { ExistingProjectAdoptionApproveRequest } from "../adoption/adoption-approval-daemon-rpc.js";
import { parseExistingProjectAdoptionApplyRequest } from "../adoption/adoption-apply-daemon-rpc.js";
import type { ExistingProjectAdoptionApplyRequest } from "../adoption/adoption-apply-daemon-rpc.js";
import { parseFeatureIntentDaemonRequest } from "./feature-intent-daemon-rpc.js";
import type { FeatureIntentDaemonRequest } from "./feature-intent-daemon-rpc.js";
import { parseBoundedExecutionDaemonRequest } from "./bounded-execution-daemon-rpc.js";
import type { BoundedExecutionDaemonRequest } from "./bounded-execution-daemon-rpc.js";
import { parseContinuousLoopDaemonRequest } from "./continuous-loop-daemon-rpc.js";
import type { ContinuousLoopDaemonRequest } from "./continuous-loop-daemon-rpc.js";
import { parseNeutronSessionDaemonRequest } from "../neutron/session/neutron-session-rpc.js";
import type { NeutronDaemonRequest } from "../neutron/session/neutron-session-rpc.js";
import { parseNeutronGraphDaemonRequest } from "../neutron/graph/neutron-graph-rpc.js";
import type { NeutronGraphDaemonRequest } from "../neutron/graph/neutron-graph-rpc.js";
import { parseNeutronMutationReviewDaemonRequest } from "../neutron/mutation/review/neutron-mutation-review-rpc.js";
import type { NeutronMutationReviewDaemonRequest } from "../neutron/mutation/review/neutron-mutation-review-rpc.js";
import { parseNeutronMutationApproveAndApplyDaemonRequest } from "../neutron/mutation/approval/neutron-mutation-approve-apply-rpc.js";
import type { NeutronMutationApproveAndApplyRequest } from "../neutron/mutation/approval/neutron-mutation-approve-apply-rpc.js";
import { parseNeutronMutationStatusGetDaemonRequest } from "../neutron/mutation/status/neutron-mutation-status-rpc.js";
import type { NeutronMutationStatusGetRequest } from "../neutron/mutation/status/neutron-mutation-status-rpc.js";
import { parseNeutronMutationVerificationRetryDaemonRequest } from "../neutron/mutation/verification/neutron-mutation-verification-retry-rpc.js";
import type { NeutronMutationVerificationRetryRequest } from "../neutron/mutation/verification/neutron-mutation-verification-retry-rpc.js";

export type WorkspaceSliceDaemonRequest =
  | ExistingProjectWorkspacePrepareRequest
  | ExistingProjectAdoptionPlanRequest
  | ExistingProjectAdoptionDecisionsRequest
  | ExistingProjectAdoptionPrepareRequest
  | ExistingProjectAdoptionRevalidateRequest
  | ExistingProjectAdoptionApproveRequest
  | ExistingProjectAdoptionApplyRequest
  | FeatureIntentDaemonRequest
  | BoundedExecutionDaemonRequest
  | ContinuousLoopDaemonRequest
  | FoundationScaffoldDaemonRequest
  | NeutronDaemonRequest
  | NeutronGraphDaemonRequest
  | NeutronMutationReviewDaemonRequest
  | NeutronMutationApproveAndApplyRequest
  | NeutronMutationStatusGetRequest
  | NeutronMutationVerificationRetryRequest;

export function parseWorkspaceSliceDaemonRequest(
  method: string,
  params: Record<string, unknown>,
  id: RequestId,
): WorkspaceSliceDaemonRequest | null {
  return (
    parseExistingProjectDaemonRequest(method, params, id) ??
    parseExistingProjectAdoptionPlanRequest(method, params, id) ??
    parseExistingProjectAdoptionDecisionsRequest(method, params, id) ??
    parseExistingProjectAdoptionPrepareRequest(method, params, id) ??
    parseExistingProjectAdoptionRevalidateRequest(method, params, id) ??
    parseExistingProjectAdoptionApproveRequest(method, params, id) ??
    parseExistingProjectAdoptionApplyRequest(method, params, id) ??
    parseFeatureIntentDaemonRequest(method, params, id) ??
    parseBoundedExecutionDaemonRequest(method, params, id) ??
    parseContinuousLoopDaemonRequest(method, params, id) ??
    parseFoundationScaffoldDaemonRequest(method, params, id) ??
    parseNeutronSessionDaemonRequest(method, params, id) ??
    parseNeutronGraphDaemonRequest(method, params, id) ??
    parseNeutronMutationReviewDaemonRequest(method, params, id) ??
    parseNeutronMutationApproveAndApplyDaemonRequest(method, params, id) ??
    parseNeutronMutationStatusGetDaemonRequest(method, params, id) ??
    parseNeutronMutationVerificationRetryDaemonRequest(method, params, id)
  );
}
