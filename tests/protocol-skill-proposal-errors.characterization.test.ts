import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SkillProposal,
  validateSkillProposal,
} from "../packages/protocol/src/index.js";

const validProposal = {
  schemaVersion: "1",
  id: "prop-001",
  name: "auth-guard-pattern",
  version: "1.0.0",
  state: "proposed",
  sourceTaskIds: ["task-101"],
  observedPattern: "Pattern X",
  confidence: 0.85,
  uncertainty: "Low risk",
  requestedCapabilities: ["auth"],
  supportedProfiles: ["api"],
  validationExpectations: ["Pass unit tests"],
  privacyImpact: "None",
  trustClass: "agent-generated",
  content: "# Instructions",
  createdAt: "2026-07-26T00:00:00.000Z",
  updatedAt: "2026-07-26T00:00:00.000Z",
} as const satisfies SkillProposal;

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

describe("protocol skill proposal errors (P2.B16 Stage A)", () => {
  it("locks exact errors and rejection precedence for validateSkillProposal", () => {
    expect(thrownProtocolError(() => validateSkillProposal(null))).toEqual({
      code: -32602,
      message: "skill proposal must be an object",
    });
    expect(thrownProtocolError(() => validateSkillProposal([]))).toEqual({
      code: -32602,
      message: "skill proposal must be an object",
    });
    expect(thrownProtocolError(() => validateSkillProposal(undefined))).toEqual(
      {
        code: -32602,
        message: "skill proposal must be an object",
      },
    );
    expect(thrownProtocolError(() => validateSkillProposal("x"))).toEqual({
      code: -32602,
      message: "skill proposal must be an object",
    });
    expect(thrownProtocolError(() => validateSkillProposal({}))).toEqual({
      code: -32602,
      message: "unsupported skill proposal schema version",
    });
    expect(
      thrownProtocolError(() => validateSkillProposal({ schemaVersion: "2" })),
    ).toEqual({
      code: -32602,
      message: "unsupported skill proposal schema version",
    });
    expect(
      thrownProtocolError(() => validateSkillProposal({ schemaVersion: 1 })),
    ).toEqual({
      code: -32602,
      message: "unsupported skill proposal schema version",
    });
    expect(
      thrownProtocolError(() => validateSkillProposal({ schemaVersion: "1" })),
    ).toEqual({
      code: -32602,
      message: "state must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ schemaVersion: "1", state: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "state must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ schemaVersion: "1", state: "nope" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid state: nope",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          schemaVersion: "1",
          state: "nope",
          trustClass: "nope",
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid state: nope",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, trustClass: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, trustClass: "trusted" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid trustClass",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          trustClass: "nope",
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid trustClass",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, id: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, id: "", name: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, name: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "name must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, name: "", version: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "name must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, version: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "version must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          version: "",
          sourceTaskIds: "a",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "version must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, sourceTaskIds: "a" }),
      ),
    ).toEqual({
      code: -32602,
      message: "sourceTaskIds must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, sourceTaskIds: [1] }),
      ),
    ).toEqual({
      code: -32602,
      message: "sourceTaskIds must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          sourceTaskIds: "a",
          observedPattern: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "sourceTaskIds must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, observedPattern: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "observedPattern must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          observedPattern: "",
          uncertainty: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "observedPattern must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, uncertainty: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "uncertainty must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          uncertainty: "",
          requestedCapabilities: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "uncertainty must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          requestedCapabilities: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "requestedCapabilities must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          requestedCapabilities: null,
          supportedProfiles: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "requestedCapabilities must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          supportedProfiles: [1],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "supportedProfiles must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          supportedProfiles: null,
          validationExpectations: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "supportedProfiles must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          validationExpectations: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "validationExpectations must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          validationExpectations: null,
          privacyImpact: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "validationExpectations must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, privacyImpact: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "privacyImpact must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          privacyImpact: "",
          content: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "privacyImpact must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, content: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "content must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          content: "",
          createdAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "content must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({
          ...validProposal,
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillProposal({ ...validProposal, updatedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });
  });
});
