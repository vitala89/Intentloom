import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  createProjectTimelineResponse,
  parseProjectTimelineResponse,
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

const validTimeline = createProjectTimelineResponse("timeline-1", {
  operationVersion: 1,
  root: "/canonical/project",
  caseType: "release",
  caseId: "release:project",
  quality: "complete",
  events: [
    {
      id: "e1",
      eventType: "commit",
      timestamp: 1,
      commitId: "abc",
      parents: ["p"],
      changedPaths: ["a"],
      source: "local-git",
      trust: "local-observed-unverified",
    },
  ],
  findings: [],
  diagnostics: [],
});

describe("protocol daemon-read timeline response errors", () => {
  it("locks timeline response errors and rejection precedence", () => {
    const event = validTimeline.result.events[0]!;
    expect(
      thrownProtocolError(() => parseProjectTimelineResponse(null)),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({ ...validTimeline, jsonrpc: "1.0" }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          result: validTimeline.result,
          id: validTimeline.id,
        }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({ ...validTimeline, id: true }),
      ),
    ).toEqual({
      code: -32600,
      message: "request id must be a string or number",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({ ...validTimeline, id: null }),
      ),
    ).toEqual({
      code: -32600,
      message: "request id must be a string or number",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({ ...validTimeline, result: "x" }),
      ),
    ).toEqual({ code: -32600, message: "result must be an object" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            protocolVersion: 2,
            quality: "nope",
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported project timeline version",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, operationVersion: 2 },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported project timeline version",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, caseType: "other" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported project timeline version",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, quality: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline quality must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            quality: "nope",
            events: null,
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timeline quality" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, events: {} },
        }),
      ),
    ).toEqual({ code: -32602, message: "events must be an array" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, events: [1] },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline event must be an object",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            events: [{ ...event, eventType: "tag", timestamp: "x" }],
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timeline event" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            events: [{ ...event, source: "remote" }],
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timeline event" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            events: [{ ...event, trust: "verified" }],
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timeline event" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            events: [{ ...event, timestamp: "x", id: "" }],
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timeline timestamp" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            events: [{ ...event, timestamp: Number.NaN }],
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timeline timestamp" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            events: [{ ...event, id: "" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline event id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            events: [{ ...event, commitId: "" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline commit id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            events: [{ ...event, parents: "x" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline parents must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: {
            ...validTimeline.result,
            events: [{ ...event, changedPaths: [1] }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline changedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, findings: "x", root: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline findings must be an array",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, findings: ["other"] },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timeline finding" });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, root: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "root must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, caseId: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "caseId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectTimelineResponse({
          ...validTimeline,
          result: { ...validTimeline.result, diagnostics: "x" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "diagnostics must be an array of strings",
    });
  });
});
