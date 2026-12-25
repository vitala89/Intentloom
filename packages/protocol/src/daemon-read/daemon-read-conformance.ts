import type { JsonRpcRequest, JsonRpcSuccess, RequestId } from "../jsonrpc.js";
import {
  CONFORMANCE_TREND_SUMMARY_METHOD,
  ENGINEERING_CONFORMANCE_METHOD,
  PROTOCOL_VERSION,
  WORKFLOW_DURATION_SUMMARY_METHOD,
  WORKFLOW_REPETITION_SUMMARY_METHOD,
  WORKFLOW_TRANSITION_INTERVALS_METHOD,
  WORKFLOW_VARIANT_SUMMARY_METHOD,
} from "../jsonrpc.js";
import type {
  EngineeringConformanceReport,
  EngineeringWorkflowPolicy,
  GenericTimeline,
} from "../engineering-conformance/engineering-conformance-report.js";
import { validateEngineeringConformanceReport } from "../engineering-conformance/engineering-conformance-report.js";
import type {
  ConformanceTrendSummaryReport,
  WorkflowDurationSummaryReport,
  WorkflowRepetitionSummaryReport,
  WorkflowVariantSummaryReport,
} from "../workflow-summary/workflow-summary-reports.js";
import {
  validateConformanceTrendSummaryReport,
  validateWorkflowDurationSummaryReport,
  validateWorkflowRepetitionSummaryReport,
  validateWorkflowVariantSummaryReport,
} from "../workflow-summary/workflow-summary-reports.js";
import type { WorkflowTransitionIntervalsReport } from "../workflow-summary/workflow-summary-transition.js";
import { validateWorkflowTransitionIntervalsReport } from "../workflow-summary/workflow-summary-transition.js";

export interface EngineeringConformanceParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly root: string;
  readonly timeline: GenericTimeline;
  readonly policy: EngineeringWorkflowPolicy;
}
export interface EngineeringConformanceResultPayload {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly report: EngineeringConformanceReport;
}
export type EngineeringConformanceRequest = JsonRpcRequest<
  typeof ENGINEERING_CONFORMANCE_METHOD,
  EngineeringConformanceParams
>;
export type EngineeringConformanceResponse =
  JsonRpcSuccess<EngineeringConformanceResultPayload>;

export interface WorkflowVariantSummaryParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly timelines: readonly GenericTimeline[];
}
export interface WorkflowVariantSummaryResultPayload {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly report: WorkflowVariantSummaryReport;
}
export type WorkflowVariantSummaryRequest = JsonRpcRequest<
  typeof WORKFLOW_VARIANT_SUMMARY_METHOD,
  WorkflowVariantSummaryParams
>;
export type WorkflowVariantSummaryResponse =
  JsonRpcSuccess<WorkflowVariantSummaryResultPayload>;

export interface WorkflowDurationSummaryParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly timelines: readonly GenericTimeline[];
}
export interface WorkflowDurationSummaryResultPayload {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly report: WorkflowDurationSummaryReport;
}
export type WorkflowDurationSummaryRequest = JsonRpcRequest<
  typeof WORKFLOW_DURATION_SUMMARY_METHOD,
  WorkflowDurationSummaryParams
>;
export type WorkflowDurationSummaryResponse =
  JsonRpcSuccess<WorkflowDurationSummaryResultPayload>;

export interface ConformanceTrendSummaryParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly reports: readonly EngineeringConformanceReport[];
}
export interface ConformanceTrendSummaryResultPayload {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly report: ConformanceTrendSummaryReport;
}
export type ConformanceTrendSummaryRequest = JsonRpcRequest<
  typeof CONFORMANCE_TREND_SUMMARY_METHOD,
  ConformanceTrendSummaryParams
>;
export type ConformanceTrendSummaryResponse =
  JsonRpcSuccess<ConformanceTrendSummaryResultPayload>;

export interface WorkflowRepetitionSummaryParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly timelines: readonly GenericTimeline[];
}
export interface WorkflowRepetitionSummaryResultPayload {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly report: WorkflowRepetitionSummaryReport;
}
export type WorkflowRepetitionSummaryRequest = JsonRpcRequest<
  typeof WORKFLOW_REPETITION_SUMMARY_METHOD,
  WorkflowRepetitionSummaryParams
>;
export type WorkflowRepetitionSummaryResponse =
  JsonRpcSuccess<WorkflowRepetitionSummaryResultPayload>;

export interface WorkflowTransitionIntervalsParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly timelines: readonly GenericTimeline[];
}
export interface WorkflowTransitionIntervalsResultPayload {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly report: WorkflowTransitionIntervalsReport;
}
export type WorkflowTransitionIntervalsRequest = JsonRpcRequest<
  typeof WORKFLOW_TRANSITION_INTERVALS_METHOD,
  WorkflowTransitionIntervalsParams
>;
export type WorkflowTransitionIntervalsResponse =
  JsonRpcSuccess<WorkflowTransitionIntervalsResultPayload>;

export function createEngineeringConformanceRequest(
  id: RequestId,
  params: Omit<EngineeringConformanceParams, "protocolVersion">,
): EngineeringConformanceRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: ENGINEERING_CONFORMANCE_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      root: params.root,
      timeline: params.timeline,
      policy: params.policy,
    },
  };
}

export function createWorkflowVariantSummaryRequest(
  id: RequestId,
  params: Omit<WorkflowVariantSummaryParams, "protocolVersion">,
): WorkflowVariantSummaryRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: WORKFLOW_VARIANT_SUMMARY_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      timelines: params.timelines,
    },
  };
}

export function createWorkflowDurationSummaryRequest(
  id: RequestId,
  params: Omit<WorkflowDurationSummaryParams, "protocolVersion">,
): WorkflowDurationSummaryRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: WORKFLOW_DURATION_SUMMARY_METHOD,
    params: { protocolVersion: PROTOCOL_VERSION, timelines: params.timelines },
  };
}

export function createConformanceTrendSummaryRequest(
  id: RequestId,
  params: Omit<ConformanceTrendSummaryParams, "protocolVersion">,
): ConformanceTrendSummaryRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: CONFORMANCE_TREND_SUMMARY_METHOD,
    params: { protocolVersion: PROTOCOL_VERSION, reports: params.reports },
  };
}

export function createWorkflowRepetitionSummaryRequest(
  id: RequestId,
  params: Omit<WorkflowRepetitionSummaryParams, "protocolVersion">,
): WorkflowRepetitionSummaryRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: WORKFLOW_REPETITION_SUMMARY_METHOD,
    params: { protocolVersion: PROTOCOL_VERSION, timelines: params.timelines },
  };
}

export function createWorkflowTransitionIntervalsRequest(
  id: RequestId,
  params: Omit<WorkflowTransitionIntervalsParams, "protocolVersion">,
): WorkflowTransitionIntervalsRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: WORKFLOW_TRANSITION_INTERVALS_METHOD,
    params: { protocolVersion: PROTOCOL_VERSION, timelines: params.timelines },
  };
}

export function createEngineeringConformanceResponse(
  id: RequestId,
  result: Omit<EngineeringConformanceResultPayload, "protocolVersion">,
): EngineeringConformanceResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      report: validateEngineeringConformanceReport(result.report),
    },
  };
}

export function createWorkflowVariantSummaryResponse(
  id: RequestId,
  result: Omit<WorkflowVariantSummaryResultPayload, "protocolVersion">,
): WorkflowVariantSummaryResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      report: validateWorkflowVariantSummaryReport(result.report),
    },
  };
}

export function createWorkflowDurationSummaryResponse(
  id: RequestId,
  result: Omit<WorkflowDurationSummaryResultPayload, "protocolVersion">,
): WorkflowDurationSummaryResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      report: validateWorkflowDurationSummaryReport(result.report),
    },
  };
}

export function createConformanceTrendSummaryResponse(
  id: RequestId,
  result: Omit<ConformanceTrendSummaryResultPayload, "protocolVersion">,
): ConformanceTrendSummaryResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      report: validateConformanceTrendSummaryReport(result.report),
    },
  };
}

export function createWorkflowRepetitionSummaryResponse(
  id: RequestId,
  result: Omit<WorkflowRepetitionSummaryResultPayload, "protocolVersion">,
): WorkflowRepetitionSummaryResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      report: validateWorkflowRepetitionSummaryReport(result.report),
    },
  };
}

export function createWorkflowTransitionIntervalsResponse(
  id: RequestId,
  result: Omit<WorkflowTransitionIntervalsResultPayload, "protocolVersion">,
): WorkflowTransitionIntervalsResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      report: validateWorkflowTransitionIntervalsReport(result.report),
    },
  };
}
