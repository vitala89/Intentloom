export const foundationScaffoldUsage =
  "Usage: intentloom foundation <scaffold-prepare|scaffold-get|scaffold-compare|scaffold-validate|scaffold-apply|scaffold-rollback> " +
  "[--workshop-id ID] [--root PATH] [--plan-id ID] [--existing-paths a,b] [--granted-capabilities a,b] [--json]";

export interface ParsedScaffoldFlags {
  readonly json: boolean;
  readonly workshopId?: string;
  readonly root?: string;
  readonly planId?: string;
  readonly existingPaths?: readonly string[];
  readonly grantedCapabilities?: readonly string[];
}

export interface ScaffoldParseState {
  json: boolean;
  workshopId: string | undefined;
  root: string | undefined;
  planId: string | undefined;
  existingPaths: readonly string[] | undefined;
  grantedCapabilities: readonly string[] | undefined;
}

export function createScaffoldParseState(): ScaffoldParseState {
  return {
    json: false,
    workshopId: undefined,
    root: undefined,
    planId: undefined,
    existingPaths: undefined,
    grantedCapabilities: undefined,
  };
}
