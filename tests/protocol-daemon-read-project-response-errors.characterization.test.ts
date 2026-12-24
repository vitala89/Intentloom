import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  createDoctorResponse,
  createInspectResponse,
  parseDoctorResponse,
  parseInspectResponse,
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

const validDoctor = createDoctorResponse(1, {
  findings: [
    {
      code: "metadata-missing",
      severity: "warning",
      category: "config",
      path: ".aif/config.yaml",
      message: "configuration is missing",
    },
  ],
  diagnostics: ["configuration is missing"],
  exitCode: 0,
});

const validInspect = createInspectResponse("inspect-1", {
  projectId: "project-local",
  root: "/canonical/project",
});

describe("protocol daemon-read doctor and inspect response errors", () => {
  it("locks doctor and inspect response errors and precedence", () => {
    expect(thrownProtocolError(() => parseDoctorResponse(null))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({ ...validDoctor, jsonrpc: "1.0" }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({ ...validDoctor, id: null }),
      ),
    ).toEqual({
      code: -32600,
      message: "request id must be a string or number",
    });
    expect(
      thrownProtocolError(() => parseDoctorResponse({ jsonrpc: "2.0", id: 1 })),
    ).toEqual({ code: -32600, message: "result must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({ ...validDoctor, result: [] }),
      ),
    ).toEqual({ code: -32600, message: "result must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: { ...validDoctor.result, protocolVersion: 2, findings: "x" },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: { ...validDoctor.result, findings: "x", exitCode: 9 },
        }),
      ),
    ).toEqual({ code: -32602, message: "findings must be an array" });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: { ...validDoctor.result, findings: ["x"] },
        }),
      ),
    ).toEqual({ code: -32602, message: "finding must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: {
            ...validDoctor.result,
            findings: [
              {
                code: "",
                severity: "",
                category: "",
                path: "",
                message: "",
              },
            ],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "finding severity must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: {
            ...validDoctor.result,
            findings: [
              {
                ...validDoctor.result.findings[0],
                code: "",
                severity: "fatal",
              },
            ],
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid finding severity" });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: {
            ...validDoctor.result,
            findings: [{ ...validDoctor.result.findings[0], code: "" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "finding code must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: {
            ...validDoctor.result,
            findings: [{ ...validDoctor.result.findings[0], category: "" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "finding category must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: {
            ...validDoctor.result,
            findings: [{ ...validDoctor.result.findings[0], path: "" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "finding path must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: {
            ...validDoctor.result,
            findings: [{ ...validDoctor.result.findings[0], message: "" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "finding message must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: {
            ...validDoctor.result,
            exitCode: 2,
            diagnostics: "x",
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid doctor exit code" });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: { ...validDoctor.result, diagnostics: [1] },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "diagnostics must be an array of strings",
    });

    expect(thrownProtocolError(() => parseInspectResponse(null))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({ ...validInspect, jsonrpc: 2 }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({
          result: validInspect.result,
          id: validInspect.id,
        }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({ ...validInspect, id: true }),
      ),
    ).toEqual({
      code: -32600,
      message: "request id must be a string or number",
    });
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({ ...validInspect, id: null }),
      ),
    ).toEqual({
      code: -32600,
      message: "request id must be a string or number",
    });
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({ ...validInspect, result: null }),
      ),
    ).toEqual({ code: -32600, message: "result must be an object" });
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({
          ...validInspect,
          result: { ...validInspect.result, protocolVersion: 2 },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({
          ...validInspect,
          result: { protocolVersion: 1, projectId: "", root: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({
          ...validInspect,
          result: { ...validInspect.result, root: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "root must be a non-empty string",
    });
  });
});
