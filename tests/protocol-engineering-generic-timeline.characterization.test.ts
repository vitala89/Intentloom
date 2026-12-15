import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type GenericTimeline,
  type TimelineEventRef,
  validateGenericTimeline,
} from "../packages/protocol/src/index.js";

const validEvent = {
  activity: "pull-request.reviewed",
  source: "github-export",
  sourceId: "review:1",
  timestamp: "2026-07-24T00:30:00Z",
  commitIds: ["abc123"],
  evidenceType: "code-review",
} as const satisfies TimelineEventRef;

const validTimeline = {
  caseType: "pull-request",
  caseId: "pr:101",
  events: [validEvent],
} as const satisfies GenericTimeline;

const validTimelineSerializedBytes = Buffer.byteLength(
  JSON.stringify(validTimeline),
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

describe("protocol engineering generic timeline (P2.B5 Stage A)", () => {
  it("locks validateGenericTimeline through the public API", () => {
    const accepted = validateGenericTimeline(validTimeline);
    expect(accepted).toStrictEqual(validTimeline);
    expect(Object.keys(accepted)).toEqual(["caseType", "caseId", "events"]);
    expect(Object.keys(accepted.events[0]!)).toEqual([
      "activity",
      "source",
      "sourceId",
      "timestamp",
      "commitIds",
      "evidenceType",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validTimelineSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validTimeline));

    const empty = validateGenericTimeline({
      caseType: "incident",
      caseId: "inc:1",
      events: [],
    });
    expect(empty).toStrictEqual({
      caseType: "incident",
      caseId: "inc:1",
      events: [],
    });

    const minimalEvent = validateGenericTimeline({
      caseType: "migration",
      caseId: "mig:1",
      events: [
        {
          activity: "migration.started",
          source: "ops",
          sourceId: "job:1",
          timestamp: "",
          evidenceType: "",
        },
      ],
    });
    expect(minimalEvent.events[0]).toStrictEqual({
      activity: "migration.started",
      source: "ops",
      sourceId: "job:1",
    });
    expect(minimalEvent.events[0]).not.toHaveProperty("timestamp");
    expect(minimalEvent.events[0]).not.toHaveProperty("evidenceType");
    expect(minimalEvent.events[0]).not.toHaveProperty("commitIds");

    expect(thrownProtocolError(() => validateGenericTimeline(null))).toEqual({
      code: -32602,
      message: "timeline events must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "pull-request",
          caseId: "pr:1",
          events: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline events must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "not-a-case-type",
          caseId: "pr:1",
          events: [],
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid caseType" });
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "pull-request",
          caseId: "",
          events: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "caseId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "pull-request",
          caseId: "pr:1",
          events: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "events[0] must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "pull-request",
          caseId: "pr:1",
          events: [{ ...validEvent, activity: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "events[0].activity must be a non-empty string",
    });
    expect(
      validateGenericTimeline({
        caseType: "pull-request",
        caseId: "pr:1",
        events: [
          {
            activity: "pull-request.created",
            source: "git",
            sourceId: "pr:1",
            commitIds: [""],
          },
        ],
      }).events[0]!.commitIds,
    ).toEqual([""]);
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "pull-request",
          caseId: "pr:1",
          events: [{ ...validEvent, commitIds: [1 as unknown as string] }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "events[0].commitIds must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "not-a-case-type",
          caseId: "pr:1",
          events: "not-an-array",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline events must be an array",
    });

    const withExtraFields = validateGenericTimeline({
      ...validTimeline,
      extra: true,
      events: [{ ...validEvent, extra: true }],
    });
    expect(withExtraFields).toStrictEqual(validTimeline);
  });
});
