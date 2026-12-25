import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type AgentWorkspaceMode,
  type WorkspaceConversationRecord,
  type WorkspaceMessage,
  validateWorkspaceConversationRecord,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const workspaceConversationPath =
  "packages/protocol/src/workspace-conversation/workspace-conversation-record.ts";
const protocolRoot = "packages/protocol/src";

const packageExports = {
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph-rpc.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
  "./neutron-graph-snapshot": "./src/neutron/graph/neutron-graph.ts",
  "./neutron-session-activity":
    "./src/neutron/session/neutron-session-activity.ts",
  "./neutron-graph-mutation":
    "./src/neutron/mutation/neutron-graph-mutation.ts",
  "./neutron-mutation-apply":
    "./src/neutron/mutation/apply/neutron-mutation-apply.ts",
  "./neutron-mutation-approval":
    "./src/neutron/mutation/approval/neutron-mutation-approval.ts",
  "./neutron-mutation-approval-intent":
    "./src/neutron/mutation/approval/neutron-mutation-approval-intent.ts",
  "./neutron-mutation-approve-apply-result":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-result.ts",
  "./neutron-mutation-approve-apply-rpc":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-rpc.ts",
  "./neutron-mutation-proposal-candidate":
    "./src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts",
  "./neutron-mutation-review-artifact":
    "./src/neutron/mutation/review/neutron-mutation-review-artifact.ts",
  "./neutron-mutation-review-view":
    "./src/neutron/mutation/review/neutron-mutation-review-view.ts",
  "./neutron-mutation-status-result":
    "./src/neutron/mutation/status/neutron-mutation-status-result.ts",
  "./neutron-mutation-status-rpc":
    "./src/neutron/mutation/status/neutron-mutation-status-rpc.ts",
  "./neutron-mutation-undo":
    "./src/neutron/mutation/undo/neutron-mutation-undo.ts",
  "./neutron-mutation-undo-execution":
    "./src/neutron/mutation/undo/neutron-mutation-undo-execution.ts",
  "./neutron-mutation-undo-request":
    "./src/neutron/mutation/undo/neutron-mutation-undo-request.ts",
  "./neutron-mutation-undo-result":
    "./src/neutron/mutation/undo/neutron-mutation-undo-result.ts",
  "./neutron-mutation-undo-snapshot":
    "./src/neutron/mutation/undo/neutron-mutation-undo-snapshot.ts",
  "./neutron-mutation-verification":
    "./src/neutron/mutation/verification/neutron-mutation-verification.ts",
  "./neutron-mutation-verification-retry-result":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-result.ts",
  "./neutron-mutation-verification-retry-rpc":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-rpc.ts",
  "./approved-apply": "./src/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const workspaceConversationMetrics = {
  effectiveCodeLines: 74,
  physicalLines: 82,
};

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const agentWorkspaceModeDefinition =
  'export type AgentWorkspaceMode = "discuss" | "inspect" | "plan" | "review";';

const workspaceMessageDefinition = `export interface WorkspaceMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly timestamp: string;
}`;

const workspaceConversationRecordDefinition = `export interface WorkspaceConversationRecord {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly projectId: string;
  readonly mode: AgentWorkspaceMode;
  readonly messages: readonly WorkspaceMessage[];
  readonly createdAt: string;
  readonly updatedAt: string;
}`;

const validateWorkspaceConversationRecordSignature =
  "export function validateWorkspaceConversationRecord(\n  value: unknown,\n): WorkspaceConversationRecord {";

const neutronSubagentRoleDefinition = `export type NeutronSubagentRole =
  | "research"
  | "arch-checker"
  | "test-runner"
  | "conformance-auditor"
  | "custom";`;

const modes = [
  "discuss",
  "inspect",
  "plan",
  "review",
] as const satisfies readonly AgentWorkspaceMode[];

const validMessage = {
  id: "msg-1",
  role: "user",
  content: "hello",
  timestamp: "2026-12-15T00:00:00.000Z",
} as const satisfies WorkspaceMessage;

const validRecord = {
  schemaVersion: "1",
  id: "conv-1",
  projectId: "project-local",
  mode: "discuss",
  messages: [validMessage],
  createdAt: "2026-12-15T00:00:00.000Z",
  updatedAt: "2026-12-15T00:00:01.000Z",
} as const satisfies WorkspaceConversationRecord;

const validSerializedBytes = Buffer.byteLength(JSON.stringify(validRecord));

function thrownProtocolError(run: () => unknown): {
  code: ProtocolValidationError["code"];
  message: string;
} {
  let caught: unknown;
  try {
    run();
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(ProtocolValidationError);
  const failure = caught as ProtocolValidationError;
  return { code: failure.code, message: failure.message };
}

describe("protocol workspace conversation (P2.B6 Stage A)", () => {
  it("locks workspace conversation extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const conversationSource = readFileSync(workspaceConversationPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(conversationSource, workspaceConversationPath),
    ).toMatchObject(workspaceConversationMetrics);
    expect(existsSync(workspaceConversationPath)).toBe(true);
    expect(conversationSource).toContain(agentWorkspaceModeDefinition);
    expect(conversationSource).toContain(workspaceMessageDefinition);
    expect(conversationSource).toContain(workspaceConversationRecordDefinition);
    expect(conversationSource).toContain(
      validateWorkspaceConversationRecordSignature,
    );
    expect(conversationSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(conversationSource).toContain(
      'from "../protocol-validation-error.js"',
    );
    expect(conversationSource).toMatch(/^export type AgentWorkspaceMode =/m);
    expect(conversationSource).toMatch(
      /^export interface WorkspaceMessage \{/m,
    );
    expect(conversationSource).toMatch(
      /^export interface WorkspaceConversationRecord \{/m,
    );
    expect(conversationSource).toMatch(
      /^export function validateWorkspaceConversationRecord\(/m,
    );
    expect(conversationSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(agentWorkspaceModeDefinition);
    expect(source).not.toContain(workspaceMessageDefinition);
    expect(source).not.toContain(workspaceConversationRecordDefinition);
    expect(source).not.toContain(validateWorkspaceConversationRecordSignature);
    expect(source).toContain(
      'from "./workspace-conversation/workspace-conversation-record.js"',
    );
    expect(source).toContain(
      'export * from "./workspace-conversation/workspace-conversation-record.js"',
    );
    expect(source).toContain(
      'export * from "./workspace-conversation/workspace-conversation-record.js"',
    );
    expect(source).toContain(neutronSubagentRoleDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);
    expect(source).toMatch(
      /^export function validateNeutronSubagentTaskRecord\(/m,
    );

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./workspace-conversation");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
  });

  it("records zero protocol SCCs and layer violations on the live tree", () => {
    const sources = loadTrackedSources();
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: false }),
    ).toEqual([]);
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: true }),
    ).toEqual([]);

    const report = collectDependencyReport(sources);
    expect(
      report.cycles.filter(
        (cycle: { root: string; files: string[] }) =>
          cycle.root === protocolRoot ||
          cycle.files.some((file) => file.includes("packages/protocol/")),
      ),
    ).toEqual([]);
    expect(
      report.layerViolations.filter((violation: string) =>
        violation.includes("protocol"),
      ),
    ).toEqual([]);
  }, 60_000);

  it("locks validateWorkspaceConversationRecord through the public API", () => {
    const accepted = validateWorkspaceConversationRecord(validRecord);
    expect(accepted).toStrictEqual(validRecord);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "id",
      "projectId",
      "mode",
      "messages",
      "createdAt",
      "updatedAt",
    ]);
    expect(Object.keys(accepted.messages[0]!)).toEqual([
      "id",
      "role",
      "content",
      "timestamp",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validRecord));

    for (const mode of modes) {
      expect(
        validateWorkspaceConversationRecord({ ...validRecord, mode }).mode,
      ).toBe(mode);
    }

    const emptyMessages = validateWorkspaceConversationRecord({
      ...validRecord,
      messages: [],
    });
    expect(emptyMessages.messages).toEqual([]);

    const multiple = validateWorkspaceConversationRecord({
      ...validRecord,
      messages: [
        validMessage,
        {
          id: "msg-2",
          role: "assistant",
          content: "world",
          timestamp: "2026-12-15T00:00:02.000Z",
        },
      ],
    });
    expect(multiple.messages).toHaveLength(2);
    expect(multiple.messages[0]!.role).toBe("user");
    expect(multiple.messages[1]!.role).toBe("assistant");

    const permissive = validateWorkspaceConversationRecord({
      ...validRecord,
      id: " ",
      projectId: "\t",
      createdAt: " not-iso ",
      updatedAt: "also-not-iso",
      messages: [
        {
          id: " ",
          role: "user",
          content: " ",
          timestamp: "not-an-iso-timestamp",
        },
      ],
      extra: true,
    });
    expect(permissive).toStrictEqual({
      schemaVersion: "1",
      id: " ",
      projectId: "\t",
      mode: "discuss",
      messages: [
        {
          id: " ",
          role: "user",
          content: " ",
          timestamp: "not-an-iso-timestamp",
        },
      ],
      createdAt: " not-iso ",
      updatedAt: "also-not-iso",
    });
    expect(permissive).not.toHaveProperty("extra");

    expect(
      thrownProtocolError(() => validateWorkspaceConversationRecord(null)),
    ).toEqual({
      code: -32602,
      message: "workspace conversation record must be an object",
    });
    expect(
      thrownProtocolError(() => validateWorkspaceConversationRecord([])),
    ).toEqual({
      code: -32602,
      message: "workspace conversation record must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          schemaVersion: "2",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported workspace conversation record schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({ ...validRecord, mode: "" }),
      ),
    ).toEqual({ code: -32602, message: "mode must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({ ...validRecord, mode: "chat" }),
      ),
    ).toEqual({ code: -32602, message: "invalid workspace mode 'chat'" });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({ ...validRecord, mode: " " }),
      ),
    ).toEqual({ code: -32602, message: "invalid workspace mode ' '" });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: null,
        }),
      ),
    ).toEqual({ code: -32602, message: "messages must be an array" });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: ["not-an-object"],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "messages at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: [{ ...validMessage, role: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "messages[0].role must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: [{ ...validMessage, role: "system" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "messages[0].role must be 'user' or 'assistant'",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: [{ ...validMessage, id: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "messages[0].id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: [{ ...validMessage, content: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "messages[0].content must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: [{ ...validMessage, timestamp: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "messages[0].timestamp must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({ ...validRecord, id: "" }),
      ),
    ).toEqual({ code: -32602, message: "id must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({ ...validRecord, projectId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({ ...validRecord, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({ ...validRecord, updatedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          schemaVersion: "9",
          mode: "chat",
          messages: null,
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported workspace conversation record schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          mode: "chat",
          messages: null,
          id: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid workspace mode 'chat'" });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: null,
          id: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "messages must be an array" });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: [{ ...validMessage, role: "system", id: "" }],
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "messages[0].role must be 'user' or 'assistant'",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          messages: [{ ...validMessage, id: "", content: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "messages[0].id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkspaceConversationRecord({
          ...validRecord,
          id: "",
          projectId: "",
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "id must be a non-empty string" });
  });
});
