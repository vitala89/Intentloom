import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  validateSemanticRankingConfig,
} from "../packages/protocol/src/index.js";

const externalApprovalMessage =
  "external provider requires model, network destination, data scope, retention policy, and explicit approval";

const requiredMetadataFields = [
  "model",
  "networkDestination",
  "dataScope",
  "retentionPolicy",
] as const;

const nonStringMetadataValues = [1, null, true, {}] as const;

const approvedExternal = {
  schemaVersion: "1",
  enabled: true,
  provider: "external-provider",
  model: "m",
  networkDestination: "n",
  dataScope: "d",
  retentionPolicy: "r",
  externalProviderApproved: true,
} as const;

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

function omitField(
  value: Record<string, unknown>,
  field: (typeof requiredMetadataFields)[number],
): Record<string, unknown> {
  const next = { ...value };
  delete next[field];
  return next;
}

function acceptedExternal(
  enabled: boolean,
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  const accepted: Record<string, unknown> = {
    schemaVersion: "1",
    enabled,
    provider: "external-provider",
    model: "m",
    networkDestination: "n",
    dataScope: "d",
    retentionPolicy: "r",
    externalProviderApproved: true,
    ...overrides,
  };
  for (const field of requiredMetadataFields) {
    if (accepted[field] === "") delete accepted[field];
  }
  return accepted;
}

describe("protocol semantic ranking config", () => {
  it("locks independent external-provider metadata rejections and empty-string behavior", () => {
    for (const enabled of [true, false] as const) {
      const approved = { ...approvedExternal, enabled };
      expect(validateSemanticRankingConfig(approved)).toStrictEqual(approved);

      for (const field of requiredMetadataFields) {
        expect(
          thrownProtocolError(() =>
            validateSemanticRankingConfig(omitField(approved, field)),
          ),
        ).toEqual({ code: -32602, message: externalApprovalMessage });

        for (const invalid of nonStringMetadataValues) {
          expect(
            thrownProtocolError(() =>
              validateSemanticRankingConfig({ ...approved, [field]: invalid }),
            ),
          ).toEqual({ code: -32602, message: externalApprovalMessage });
        }

        const emptyAccepted = acceptedExternal(enabled, { [field]: "" });
        expect(
          validateSemanticRankingConfig({ ...approved, [field]: "" }),
        ).toStrictEqual(emptyAccepted);
        expect(emptyAccepted).not.toHaveProperty(field);
      }

      expect(
        validateSemanticRankingConfig({
          ...approved,
          model: "",
          networkDestination: "",
          dataScope: "",
          retentionPolicy: "",
        }),
      ).toStrictEqual({
        schemaVersion: "1",
        enabled,
        provider: "external-provider",
        externalProviderApproved: true,
      });
    }
  });

  it("locks explicit approval when enabled is false and preserves rejection order", () => {
    const disabledApproved = { ...approvedExternal, enabled: false };
    expect(validateSemanticRankingConfig(disabledApproved)).toStrictEqual(
      disabledApproved,
    );
    expect(
      JSON.stringify(validateSemanticRankingConfig(disabledApproved)),
    ).toBe(
      '{"schemaVersion":"1","enabled":false,"provider":"external-provider","model":"m","networkDestination":"n","dataScope":"d","retentionPolicy":"r","externalProviderApproved":true}',
    );

    const withoutApproval = { ...disabledApproved };
    delete withoutApproval.externalProviderApproved;
    expect(
      thrownProtocolError(() => validateSemanticRankingConfig(withoutApproval)),
    ).toEqual({ code: -32602, message: externalApprovalMessage });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          ...disabledApproved,
          externalProviderApproved: false,
        }),
      ),
    ).toEqual({ code: -32602, message: externalApprovalMessage });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          ...disabledApproved,
          externalProviderApproved: 1,
        }),
      ),
    ).toEqual({ code: -32602, message: externalApprovalMessage });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: false,
          provider: "external-provider",
        }),
      ),
    ).toEqual({ code: -32602, message: externalApprovalMessage });

    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          ...disabledApproved,
          enabled: "false",
        }),
      ),
    ).toEqual({ code: -32602, message: "enabled must be a boolean" });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          ...disabledApproved,
          provider: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provider must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          ...disabledApproved,
          provider: "cloud",
          model: 1,
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid provider: cloud" });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          ...disabledApproved,
          model: 1,
          networkDestination: 1,
        }),
      ),
    ).toEqual({ code: -32602, message: externalApprovalMessage });
  });
});
