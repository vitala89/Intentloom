import { describe, expect, it } from "vitest";
import {
  blueprintUsage,
  isBlueprintSubcommand,
  parseBlueprintFlags,
} from "../packages/cli/src/commands/blueprint/blueprint-parse.js";

const blueprintSubcommands = [
  "propose",
  "compare",
  "approve",
  "revoke",
] as const;

describe("blueprint parser characterization", () => {
  it("keeps the four blueprint subcommands and the usage text", () => {
    expect(blueprintUsage).toBe(
      "Usage: intentloom blueprint <propose|compare|approve|revoke> [--workshop-id ID] [--tier minimal|recommended|extensible] [--left-tier TIER] [--right-tier TIER] [--approver NAME] [--json] (compare also accepts positional tiers: compare minimal recommended ...)",
    );
    for (const subcommand of blueprintSubcommands) {
      expect(isBlueprintSubcommand(subcommand)).toBe(true);
    }
    expect(isBlueprintSubcommand(undefined)).toBe(false);
    expect(isBlueprintSubcommand("nope")).toBe(false);
    expect(isBlueprintSubcommand("blueprint-propose")).toBe(false);
  });

  it("returns json false and omits unset optional fields", () => {
    const parsed = parseBlueprintFlags([]);
    expect(parsed).toEqual({ json: false });
    expect(Object.keys(parsed)).toEqual(["json"]);
  });

  it("accepts every supported flag and keeps returned property order", () => {
    const parsed = parseBlueprintFlags([
      "--approver",
      "reviewer",
      "--right-tier",
      "extensible",
      "--left-tier",
      "minimal",
      "--tier",
      "recommended",
      "--workshop-id",
      "w1",
      "--json",
    ]);
    expect(parsed).toEqual({
      json: true,
      workshopId: "w1",
      tier: "recommended",
      leftTier: "minimal",
      rightTier: "extensible",
      approver: "reviewer",
    });
    expect(Object.keys(parsed)).toEqual([
      "json",
      "workshopId",
      "tier",
      "leftTier",
      "rightTier",
      "approver",
    ]);
  });

  it("keeps empty and single-dash values for identity flags", () => {
    expect(parseBlueprintFlags(["--workshop-id", ""])).toEqual({
      json: false,
      workshopId: "",
    });
    expect(parseBlueprintFlags(["--approver", ""])).toEqual({
      json: false,
      approver: "",
    });
    expect(
      parseBlueprintFlags(["--workshop-id", "-x", "--approver", "-a"]),
    ).toEqual({
      json: false,
      workshopId: "-x",
      approver: "-a",
    });
  });

  it("sets json true without adding other fields", () => {
    const parsed = parseBlueprintFlags(["--json"]);
    expect(parsed).toEqual({ json: true });
    expect(Object.keys(parsed)).toEqual(["json"]);
  });

  it("resolves positional compare tiers only when both flag tiers are unset", () => {
    const positional = parseBlueprintFlags(["minimal", "recommended"]);
    expect(positional).toEqual({
      json: false,
      leftTier: "minimal",
      rightTier: "recommended",
    });
    expect(Object.keys(positional)).toEqual(["json", "leftTier", "rightTier"]);

    expect(parseBlueprintFlags(["minimal"])).toEqual({ json: false });
    expect(
      parseBlueprintFlags(["minimal", "recommended", "extensible"]),
    ).toEqual({
      json: false,
      leftTier: "minimal",
      rightTier: "recommended",
    });
    expect(
      parseBlueprintFlags(["--workshop-id", "w1", "minimal", "recommended"]),
    ).toEqual({
      json: false,
      workshopId: "w1",
      leftTier: "minimal",
      rightTier: "recommended",
    });
    expect(parseBlueprintFlags(["minimal", "--json", "recommended"])).toEqual({
      json: true,
      leftTier: "minimal",
      rightTier: "recommended",
    });
  });

  it("ignores positional tiers when either compare flag is present", () => {
    expect(
      parseBlueprintFlags([
        "--left-tier",
        "minimal",
        "recommended",
        "extensible",
      ]),
    ).toEqual({
      json: false,
      leftTier: "minimal",
    });
    expect(
      parseBlueprintFlags([
        "--right-tier",
        "extensible",
        "minimal",
        "recommended",
      ]),
    ).toEqual({
      json: false,
      rightTier: "extensible",
    });
    expect(
      parseBlueprintFlags([
        "--left-tier",
        "minimal",
        "--right-tier",
        "recommended",
        "extensible",
        "minimal",
      ]),
    ).toEqual({
      json: false,
      leftTier: "minimal",
      rightTier: "recommended",
    });
    expect(
      parseBlueprintFlags(["--left-tier", "minimal", "huge", "nope"]),
    ).toEqual({
      json: false,
      leftTier: "minimal",
    });
  });
});
