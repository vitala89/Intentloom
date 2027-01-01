import { describe, expect, it } from "vitest";
import {
  foundationScaffoldUsage,
  isFoundationScaffoldSubcommand,
  parseScaffoldFlags,
} from "../packages/cli/src/commands/foundation/foundation-scaffold-parse.js";

const scaffoldSubcommands = [
  "scaffold-prepare",
  "scaffold-get",
  "scaffold-compare",
  "scaffold-validate",
  "scaffold-apply",
  "scaffold-rollback",
] as const;

describe("foundation scaffold parser characterization", () => {
  it("keeps the six scaffold subcommands and the usage text", () => {
    expect(foundationScaffoldUsage).toBe(
      "Usage: intentloom foundation <scaffold-prepare|scaffold-get|scaffold-compare|scaffold-validate|scaffold-apply|scaffold-rollback> [--workshop-id ID] [--root PATH] [--plan-id ID] [--existing-paths a,b] [--granted-capabilities a,b] [--json]",
    );
    for (const subcommand of scaffoldSubcommands) {
      expect(isFoundationScaffoldSubcommand(subcommand)).toBe(true);
    }
    expect(isFoundationScaffoldSubcommand(undefined)).toBe(false);
    expect(isFoundationScaffoldSubcommand("scaffold-nope")).toBe(false);
    expect(isFoundationScaffoldSubcommand("prepare")).toBe(false);
  });

  it("returns json false and omits unset optional fields", () => {
    const parsed = parseScaffoldFlags([]);
    expect(parsed).toEqual({ json: false });
    expect(Object.keys(parsed)).toEqual(["json"]);
  });

  it("accepts every supported flag and keeps returned property order", () => {
    const parsed = parseScaffoldFlags([
      "--granted-capabilities",
      "filesystem.write, scaffold.apply",
      "--existing-paths",
      " a, ,b ",
      "--plan-id",
      "p1",
      "--root",
      "/r",
      "--workshop-id",
      "w1",
      "--json",
    ]);
    expect(parsed).toEqual({
      json: true,
      workshopId: "w1",
      root: "/r",
      planId: "p1",
      existingPaths: ["a", "b"],
      grantedCapabilities: ["filesystem.write", "scaffold.apply"],
    });
    expect(Object.keys(parsed)).toEqual([
      "json",
      "workshopId",
      "root",
      "planId",
      "existingPaths",
      "grantedCapabilities",
    ]);
  });

  it("keeps empty string values for identity flags", () => {
    const parsed = parseScaffoldFlags([
      "--workshop-id",
      "",
      "--root",
      "",
      "--plan-id",
      "",
    ]);
    expect(parsed).toEqual({
      json: false,
      workshopId: "",
      root: "",
      planId: "",
    });
    expect(Object.keys(parsed)).toEqual([
      "json",
      "workshopId",
      "root",
      "planId",
    ]);
  });

  it("keeps values that do not start with --", () => {
    expect(parseScaffoldFlags(["--root", "-1", "--workshop-id", "-w"])).toEqual(
      {
        json: false,
        workshopId: "-w",
        root: "-1",
      },
    );
  });

  it("normalizes comma-separated lists and keeps empty list properties", () => {
    expect(parseScaffoldFlags(["--existing-paths", "a, b,c"])).toEqual({
      json: false,
      existingPaths: ["a", "b", "c"],
    });
    const emptyLists = parseScaffoldFlags([
      "--existing-paths",
      "",
      "--granted-capabilities",
      ",, ,",
    ]);
    expect(emptyLists).toEqual({
      json: false,
      existingPaths: [],
      grantedCapabilities: [],
    });
    expect(Object.keys(emptyLists)).toEqual([
      "json",
      "existingPaths",
      "grantedCapabilities",
    ]);
  });

  it("sets json true without adding other fields", () => {
    const parsed = parseScaffoldFlags(["--json"]);
    expect(parsed).toEqual({ json: true });
    expect(Object.keys(parsed)).toEqual(["json"]);
  });
});
