export type ProviderName = "github" | "gitlab";
export type ProviderEventType =
  | "pull-request"
  | "review"
  | "check"
  | "pipeline"
  | "release"
  | "commit-provenance";

export interface ProviderExportOptions {
  readonly provider: ProviderName;
  readonly projectKey: string;
  readonly payload: unknown;
  readonly maxRecords?: number;
  readonly maxStringLength?: number;
}

export interface ProviderEvidenceEvent {
  readonly id: string;
  readonly eventType: ProviderEventType;
  readonly timestamp: number | null;
  readonly sourceId: string;
  readonly provider: ProviderName;
  readonly projectKey: string;
  readonly trust: "provider-supplied-unverified" | "untrusted-external";
  readonly state?: string;
  readonly commitIds?: readonly string[];
  readonly finding?: "record-untrusted";
}

export interface ProviderEvidenceResult {
  readonly operationVersion: 1;
  readonly source: "provider-export" | "provider-live" | "external-mcp";
  readonly provider: ProviderName;
  readonly projectKey: string;
  readonly trust: "provider-supplied-unverified" | "untrusted-external";
  readonly status: "available" | "bounded" | "invalid";
  readonly events: readonly ProviderEvidenceEvent[];
  readonly diagnostics: readonly string[];
}
