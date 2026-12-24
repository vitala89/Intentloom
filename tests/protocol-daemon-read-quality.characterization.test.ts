import { describe, expect, it } from "vitest";
import {
  PROTOCOL_VERSION,
  ProtocolValidationError,
  QUALITY_CATALOG_METHOD,
  QUALITY_CHECKERS_METHOD,
  QUALITY_GRAPH_METHOD,
  QUALITY_STANDARDS_METHOD,
  createQualityCatalogRequest,
  createQualityCheckersRequest,
  createQualityGraphRequest,
  createQualityStandardsRequest,
  createQualityStandardsResponse,
  parseDaemonRequest,
  parseQualityCatalogResponse,
  parseQualityCheckersResponse,
  parseQualityGraphResponse,
  parseQualityStandardsResponse,
  parseSerializedRequest,
  serializeRequest,
} from "../packages/protocol/src/index.js";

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

const validQuality = createQualityStandardsResponse("quality-1", {
  viewmodel: { title: "standards" },
});

const qualityParsers = [
  parseQualityStandardsResponse,
  parseQualityCatalogResponse,
  parseQualityCheckersResponse,
  parseQualityGraphResponse,
] as const;

describe("protocol daemon-read quality contracts", () => {
  it("locks quality request serialization and dispatcher parsing", () => {
    const standards = createQualityStandardsRequest("quality-1", "/project");
    expect(standards).toEqual({
      jsonrpc: "2.0",
      id: "quality-1",
      method: QUALITY_STANDARDS_METHOD,
      params: { protocolVersion: PROTOCOL_VERSION, root: "/project" },
    });
    expect(serializeRequest(standards)).toBe(
      '{"jsonrpc":"2.0","id":"quality-1","method":"intentloom.quality.standards.v1","params":{"protocolVersion":1,"root":"/project"}}',
    );
    expect(parseSerializedRequest(serializeRequest(standards))).toEqual(
      standards,
    );
    expect(parseDaemonRequest(standards)).toEqual(standards);
    expect(
      parseDaemonRequest(createQualityCatalogRequest("quality-2", "/project"))
        .method,
    ).toBe(QUALITY_CATALOG_METHOD);
    expect(
      parseDaemonRequest(createQualityCheckersRequest("quality-3", "/project"))
        .method,
    ).toBe(QUALITY_CHECKERS_METHOD);
    expect(
      parseDaemonRequest(createQualityGraphRequest("quality-4", "/project"))
        .method,
    ).toBe(QUALITY_GRAPH_METHOD);
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: QUALITY_STANDARDS_METHOD,
          params: { protocolVersion: 1, root: "" },
        }),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
  });

  it("locks identical quality response errors and precedence on all four parsers", () => {
    for (const parse of qualityParsers) {
      expect(thrownProtocolError(() => parse(null))).toEqual({
        code: -32600,
        message: "jsonrpc must equal 2.0",
      });
      expect(
        thrownProtocolError(() => parse({ ...validQuality, jsonrpc: "1.0" })),
      ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
      expect(
        thrownProtocolError(() => parse({ ...validQuality, id: null })),
      ).toEqual({
        code: -32600,
        message: "request id must be a string or number",
      });
      expect(
        thrownProtocolError(() => parse({ jsonrpc: "2.0", id: 1 })),
      ).toEqual({ code: -32600, message: "result must be an object" });
      expect(
        thrownProtocolError(() =>
          parse({
            ...validQuality,
            result: {
              ...validQuality.result,
              protocolVersion: 2,
              viewmodel: "x",
            },
          }),
        ),
      ).toEqual({ code: -32602, message: "unsupported protocol version" });
      expect(
        thrownProtocolError(() =>
          parse({
            ...validQuality,
            result: { ...validQuality.result, viewmodel: null },
          }),
        ),
      ).toEqual({ code: -32602, message: "viewmodel must be an object" });
      expect(
        thrownProtocolError(() =>
          parse({
            ...validQuality,
            result: { ...validQuality.result, viewmodel: [] },
          }),
        ),
      ).toEqual({ code: -32602, message: "viewmodel must be an object" });
      expect(
        parse({
          ...validQuality,
          result: {
            protocolVersion: PROTOCOL_VERSION,
            viewmodel: { extra: true },
          },
        }).result.viewmodel,
      ).toEqual({ extra: true });
    }
  });
});
