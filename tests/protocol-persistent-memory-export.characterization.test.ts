import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type PersistentMemoryExport,
  type PersistentMemoryItem,
  type PersistentMemorySearchResult,
  validatePersistentMemoryExport,
  validatePersistentMemorySearchResult,
} from "../packages/protocol/src/index.js";

const indexPath = "packages/protocol/src/index.ts";
const memoryPath =
  "packages/protocol/src/persistent-memory/persistent-memory-item.ts";

const exportDefinition = `export interface PersistentMemoryExport {
  readonly schemaVersion: "1";
  readonly projectId: string;
  readonly exportedAt: string;
  readonly items: readonly PersistentMemoryItem[];
}`;

const renderTargetDefinition = `export type MemoryRenderTarget =
  | "claude"
  | "codex"
  | "gemini"
  | "cursor"
  | "copilot"
  | "mcp"
  | "desktop"
  | "neutron";`;

const searchDefinition = `export interface PersistentMemorySearchResult {
  readonly schemaVersion: "1";
  readonly query: string;
  readonly items: readonly PersistentMemoryItem[];
  readonly indexRebuilt: boolean;
}`;

const validateExportSignature =
  "export function validatePersistentMemoryExport(\n  value: unknown,\n): PersistentMemoryExport {";

const validateSearchSignature =
  "export function validatePersistentMemorySearchResult(\n  value: unknown,\n): PersistentMemorySearchResult {";

const validItem = {
  schemaVersion: "1",
  id: "memory-1",
  projectId: "project-local",
  classification: "working-context",
  lifecycleState: "proposed",
  trustClass: "user-supplied",
  content: "lifecycle contract fixture",
  provenance: "test",
  retentionState: "active",
  createdAt: "2026-12-14T00:00:00.000Z",
  updatedAt: "2026-12-14T00:00:00.000Z",
  audit: [],
} as const satisfies PersistentMemoryItem;

const validExport = {
  schemaVersion: "1",
  projectId: "p",
  exportedAt: "t",
  items: [validItem],
} as const satisfies PersistentMemoryExport;

const validSearch = {
  schemaVersion: "1",
  query: "q",
  items: [validItem],
  indexRebuilt: false,
} as const satisfies PersistentMemorySearchResult;

const validExportSerializedBytes = Buffer.byteLength(
  JSON.stringify(validExport),
);
const validSearchSerializedBytes = Buffer.byteLength(
  JSON.stringify(validSearch),
);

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

describe("protocol persistent memory export and search (P2.B11 Stage A)", () => {
  it("locks export and search declarations on the extracted module", () => {
    const source = readFileSync(indexPath, "utf8");
    const memorySource = readFileSync(memoryPath, "utf8");
    expect(memorySource).toContain(exportDefinition);
    expect(memorySource).toContain(renderTargetDefinition);
    expect(memorySource).toContain(searchDefinition);
    expect(memorySource).toContain(validateExportSignature);
    expect(memorySource).toContain(validateSearchSignature);
    expect(memorySource).toMatch(
      /^export interface PersistentMemoryExport \{/m,
    );
    expect(memorySource).toMatch(/^export type MemoryRenderTarget =/m);
    expect(memorySource).toMatch(
      /^export interface PersistentMemorySearchResult \{/m,
    );
    expect(memorySource).toMatch(
      /^export function validatePersistentMemoryExport\(/m,
    );
    expect(memorySource).toMatch(
      /^export function validatePersistentMemorySearchResult\(/m,
    );
    expect(memorySource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(exportDefinition);
    expect(source).not.toContain(renderTargetDefinition);
    expect(source).not.toContain(searchDefinition);
    expect(source).not.toContain(validateExportSignature);
    expect(source).not.toContain(validateSearchSignature);
    expect(source).not.toMatch(/^export interface PersistentMemoryExport \{/m);
  });

  it("locks validatePersistentMemoryExport through the public API", () => {
    const accepted = validatePersistentMemoryExport(validExport);
    expect(accepted).toStrictEqual(validExport);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "projectId",
      "exportedAt",
      "items",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validExportSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validExport));
    expect(
      validatePersistentMemoryExport({ ...validExport, items: [] }).items,
    ).toEqual([]);
    expect(
      validatePersistentMemoryExport({ ...validExport, extra: 1 }),
    ).toStrictEqual(validExport);

    expect(
      thrownProtocolError(() => validatePersistentMemoryExport(null)),
    ).toEqual({
      code: -32602,
      message: "invalid persistent memory export",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryExport({ ...validExport, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid persistent memory export",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryExport({
          ...validExport,
          items: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid persistent memory export",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryExport({ ...validExport, items: {} }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid persistent memory export",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryExport({
          ...validExport,
          schemaVersion: "2",
          items: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid persistent memory export",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryExport({ ...validExport, items: [null] }),
      ),
    ).toEqual({
      code: -32602,
      message: "persistent memory item must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryExport({ ...validExport, projectId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryExport({ ...validExport, exportedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "exportedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryExport({
          ...validExport,
          projectId: "",
          items: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryExport({
          ...validExport,
          projectId: "",
          exportedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
  });

  it("locks validatePersistentMemorySearchResult through the public API", () => {
    const accepted = validatePersistentMemorySearchResult(validSearch);
    expect(accepted).toStrictEqual(validSearch);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "query",
      "items",
      "indexRebuilt",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validSearchSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validSearch));
    expect(
      validatePersistentMemorySearchResult({ ...validSearch, extra: 1 }),
    ).toStrictEqual(validSearch);
    expect(
      validatePersistentMemorySearchResult({
        ...validSearch,
        indexRebuilt: true,
      }).indexRebuilt,
    ).toBe(true);
    expect(
      validatePersistentMemorySearchResult({
        ...validSearch,
        indexRebuilt: 1,
      }).indexRebuilt,
    ).toBe(true);
    expect(
      validatePersistentMemorySearchResult({
        ...validSearch,
        indexRebuilt: 0,
      }).indexRebuilt,
    ).toBe(false);
    expect(
      validatePersistentMemorySearchResult({
        ...validSearch,
        indexRebuilt: "yes",
      }).indexRebuilt,
    ).toBe(true);
    expect(
      validatePersistentMemorySearchResult({
        ...validSearch,
        indexRebuilt: "",
      }).indexRebuilt,
    ).toBe(false);
    expect(
      validatePersistentMemorySearchResult({
        ...validSearch,
        indexRebuilt: undefined,
      }).indexRebuilt,
    ).toBe(false);
    expect(
      validatePersistentMemorySearchResult({
        ...validSearch,
        indexRebuilt: null,
      }).indexRebuilt,
    ).toBe(false);
    expect(
      validatePersistentMemorySearchResult({
        ...validSearch,
        indexRebuilt: {},
      }).indexRebuilt,
    ).toBe(true);

    expect(
      thrownProtocolError(() => validatePersistentMemorySearchResult(null)),
    ).toEqual({
      code: -32602,
      message: "invalid persistent memory search result",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemorySearchResult({
          ...validSearch,
          schemaVersion: "2",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid persistent memory search result",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemorySearchResult({
          ...validSearch,
          items: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid persistent memory search result",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemorySearchResult({
          ...validSearch,
          schemaVersion: "2",
          items: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid persistent memory search result",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemorySearchResult({ ...validSearch, items: [null] }),
      ),
    ).toEqual({
      code: -32602,
      message: "persistent memory item must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemorySearchResult({ ...validSearch, query: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "query must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemorySearchResult({
          ...validSearch,
          query: "",
          items: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "query must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemorySearchResult({
          ...validSearch,
          query: "",
          indexRebuilt: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "query must be a non-empty string",
    });
  });
});
