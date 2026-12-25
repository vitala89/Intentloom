import type { FileSystem } from "../../../index.js";
import type { NeutronMutationUndoExecutionResult } from "@intentloom/protocol/neutron-mutation-undo-execution";
import type { NeutronMutationUndoRequest } from "@intentloom/protocol/neutron-mutation-undo-request";
import type { NeutronMutationUndoPathProjection } from "@intentloom/protocol/neutron-mutation-undo-result";
import { preflightNeutronMutationUndo } from "./neutron-mutation-undo-preflight.js";
import {
  locateUndoApplyRecord,
  undoPreflightIntent,
} from "./neutron-mutation-undo-locate.js";
import {
  loadUndoPlan,
  type NeutronMutationUndoPlan,
} from "./neutron-mutation-undo-plan.js";
import {
  closedUndoExecution,
  executionFromPreflight,
} from "./neutron-mutation-undo-public.js";

export interface ApproveAndUndoNeutronMutationInput {
  readonly directory: string;
  readonly intent: NeutronMutationUndoRequest;
  readonly fs: FileSystem;
  readonly now: number;
  readonly unchangedPathCount: number;
  readonly attempt: number;
  readonly beforeMutation?: () => Promise<void>;
  readonly failAt?: "before-write" | "after-first-mutation" | "rollback";
}

export async function previewUndoExecution(
  input: ApproveAndUndoNeutronMutationInput,
): Promise<
  | {
      readonly kind: "eligible";
      readonly paths: readonly NeutronMutationUndoPathProjection[];
    }
  | {
      readonly kind: "closed";
      readonly result: NeutronMutationUndoExecutionResult;
    }
> {
  const preview = await preflightNeutronMutationUndo({
    directory: input.directory,
    fs: input.fs,
    intent: undoPreflightIntent(input.intent),
  });
  if (preview.outcome !== "eligible" || preview.paths === undefined) {
    return { kind: "closed", result: executionFromPreflight(preview) };
  }
  return { kind: "eligible", paths: preview.paths };
}

export async function reloadUndoPlan(
  input: ApproveAndUndoNeutronMutationInput,
  paths: readonly NeutronMutationUndoPathProjection[],
): Promise<
  | { readonly kind: "ready"; readonly plan: NeutronMutationUndoPlan }
  | {
      readonly kind: "closed";
      readonly result: NeutronMutationUndoExecutionResult;
    }
> {
  const located = await locateUndoApplyRecord(input.directory, input.intent);
  if (located.kind !== "record") {
    return {
      kind: "closed",
      result: closedUndoExecution(input.intent, "integrity-failure", true),
    };
  }
  const loaded = await loadUndoPlan({
    directory: input.directory,
    record: located.record,
    root: input.intent.root,
    proposalId: input.intent.proposalId,
    declaredPaths: paths,
  });
  if (loaded.kind === "ready") return { kind: "ready", plan: loaded.plan };
  const outcome =
    loaded.kind === "unavailable"
      ? "undo-source-unavailable"
      : "integrity-failure";
  return {
    kind: "closed",
    result: closedUndoExecution(input.intent, outcome, true),
  };
}
