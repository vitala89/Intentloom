import { PROTOCOL_VERSION } from "@intentloom/protocol/jsonrpc";
import {
  NEUTRON_MUTATION_REVIEW_GET_SCHEMA_URN,
  NEUTRON_MUTATION_REVIEW_LIST_SCHEMA_URN,
  type NeutronMutationReviewGetResult,
  type NeutronMutationReviewListResult,
  type NeutronMutationReviewOutcome,
} from "@intentloom/protocol/neutron-mutation-review-view";

export function emptyNeutronMutationReviewList(
  outcome: NeutronMutationReviewOutcome,
): NeutronMutationReviewListResult {
  return {
    protocolVersion: PROTOCOL_VERSION,
    schemaVersion: NEUTRON_MUTATION_REVIEW_LIST_SCHEMA_URN,
    outcome,
    reviews: [],
  };
}

export function failedNeutronMutationReviewGet(
  outcome: NeutronMutationReviewOutcome,
): NeutronMutationReviewGetResult {
  return {
    protocolVersion: PROTOCOL_VERSION,
    schemaVersion: NEUTRON_MUTATION_REVIEW_GET_SCHEMA_URN,
    outcome,
  };
}
