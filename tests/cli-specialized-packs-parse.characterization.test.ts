import { describe, expect, it } from "vitest";
import {
  isExternalSubcommand,
  isFirstPartySubcommand,
  parseSpecializedPacksFlags,
  specializedPacksExternalUsage,
  specializedPacksUsage,
} from "../packages/cli/src/commands/specialized-packs/specialized-packs-parse.js";

const firstPartySubcommands = [
  "list",
  "detect",
  "explain",
  "compatibility",
  "checks",
] as const;

const externalSubcommands = ["preview", "activate"] as const;

describe("specialized packs parser characterization", () => {
  it("keeps first-party and external subcommands and both usage texts", () => {
    expect(specializedPacksUsage).toBe(
      "Usage: intentloom specialized-packs <list|detect|explain|compatibility|checks|external> [--root PATH] [--pack-id ID] [--pack-ids a,b] [--json]",
    );
    expect(specializedPacksExternalUsage).toBe(
      "Usage: intentloom specialized-packs external <preview|activate> [--root PATH] [--manifest-file PATH|--manifest-json JSON] [--source-json JSON] [--declared-publisher NAME] [--declared-license SPDX] [--approval-file PATH|--approval-json JSON] [--json]",
    );
    for (const subcommand of firstPartySubcommands) {
      expect(isFirstPartySubcommand(subcommand)).toBe(true);
    }
    expect(isFirstPartySubcommand(undefined)).toBe(false);
    expect(isFirstPartySubcommand("external")).toBe(false);
    expect(isFirstPartySubcommand("preview")).toBe(false);
    for (const subcommand of externalSubcommands) {
      expect(isExternalSubcommand(subcommand)).toBe(true);
    }
    expect(isExternalSubcommand(undefined)).toBe(false);
    expect(isExternalSubcommand("list")).toBe(false);
  });

  it("returns json false and omits unset optional fields", () => {
    const parsed = parseSpecializedPacksFlags([], specializedPacksUsage);
    expect(parsed).toEqual({ json: false });
    expect(Object.keys(parsed)).toEqual(["json"]);
  });

  it("accepts every supported flag and keeps returned property order", () => {
    const parsed = parseSpecializedPacksFlags(
      [
        "--declared-license",
        "MIT",
        "--declared-publisher",
        "Org",
        "--approval-json",
        "{}",
        "--approval-file",
        "a.json",
        "--source-json",
        "{}",
        "--manifest-json",
        "{}",
        "--manifest-file",
        "m.json",
        "--pack-ids",
        " a, ,b ",
        "--pack-id",
        "pack-tauri-desktop",
        "--root",
        "/r",
        "--json",
      ],
      specializedPacksUsage,
    );
    expect(parsed).toEqual({
      json: true,
      root: "/r",
      packId: "pack-tauri-desktop",
      packIds: ["a", "b"],
      manifestFile: "m.json",
      manifestJson: "{}",
      sourceJson: "{}",
      approvalFile: "a.json",
      approvalJson: "{}",
      declaredPublisher: "Org",
      declaredLicense: "MIT",
    });
    expect(Object.keys(parsed)).toEqual([
      "json",
      "root",
      "packId",
      "packIds",
      "manifestFile",
      "manifestJson",
      "sourceJson",
      "approvalFile",
      "approvalJson",
      "declaredPublisher",
      "declaredLicense",
    ]);
  });

  it("keeps empty string values for identity and input flags", () => {
    const parsed = parseSpecializedPacksFlags(
      [
        "--root",
        "",
        "--pack-id",
        "",
        "--manifest-file",
        "",
        "--declared-publisher",
        "",
        "--declared-license",
        "",
      ],
      specializedPacksExternalUsage,
    );
    expect(parsed).toEqual({
      json: false,
      root: "",
      packId: "",
      manifestFile: "",
      declaredPublisher: "",
      declaredLicense: "",
    });
    expect(Object.keys(parsed)).toEqual([
      "json",
      "root",
      "packId",
      "manifestFile",
      "declaredPublisher",
      "declaredLicense",
    ]);
  });

  it("keeps values that do not start with --", () => {
    expect(
      parseSpecializedPacksFlags(
        ["--root", "-1", "--pack-id", "-p"],
        specializedPacksUsage,
      ),
    ).toEqual({
      json: false,
      root: "-1",
      packId: "-p",
    });
  });

  it("normalizes comma-separated pack ids and keeps an empty list property", () => {
    expect(
      parseSpecializedPacksFlags(
        ["--pack-ids", "pack-a, pack-b"],
        specializedPacksUsage,
      ),
    ).toEqual({
      json: false,
      packIds: ["pack-a", "pack-b"],
    });
    const emptyLists = parseSpecializedPacksFlags(
      ["--pack-ids", ",, ,"],
      specializedPacksUsage,
    );
    expect(emptyLists).toEqual({
      json: false,
      packIds: [],
    });
    expect(Object.keys(emptyLists)).toEqual(["json", "packIds"]);
    expect(
      parseSpecializedPacksFlags(["--pack-ids", ""], specializedPacksUsage),
    ).toEqual({
      json: false,
      packIds: [],
    });
  });

  it("keeps last-value-wins for repeated value flags", () => {
    expect(
      parseSpecializedPacksFlags(
        ["--root", "/a", "--root", "/b"],
        specializedPacksUsage,
      ),
    ).toEqual({ json: false, root: "/b" });
    expect(
      parseSpecializedPacksFlags(
        ["--pack-id", "a", "--pack-id", "b"],
        specializedPacksUsage,
      ),
    ).toEqual({ json: false, packId: "b" });
    expect(
      parseSpecializedPacksFlags(
        ["--pack-ids", "a,b", "--pack-ids", "c"],
        specializedPacksUsage,
      ),
    ).toEqual({ json: false, packIds: ["c"] });
    expect(
      parseSpecializedPacksFlags(
        ["--manifest-json", "{}", "--manifest-json", "[]"],
        specializedPacksExternalUsage,
      ),
    ).toEqual({ json: false, manifestJson: "[]" });
  });

  it("accepts both manifest flags at parse time and unused flags for either usage", () => {
    expect(
      parseSpecializedPacksFlags(
        ["--manifest-file", "m.json", "--manifest-json", "{}"],
        specializedPacksExternalUsage,
      ),
    ).toEqual({
      json: false,
      manifestFile: "m.json",
      manifestJson: "{}",
    });
    expect(
      parseSpecializedPacksFlags(
        ["--manifest-json", "{}"],
        specializedPacksUsage,
      ),
    ).toEqual({ json: false, manifestJson: "{}" });
  });

  it("sets json true without adding other fields", () => {
    const parsed = parseSpecializedPacksFlags(
      ["--json"],
      specializedPacksUsage,
    );
    expect(parsed).toEqual({ json: true });
    expect(Object.keys(parsed)).toEqual(["json"]);
  });
});
