import { cwd } from "node:process";
import { describe, expect, it } from "vitest";
import { parseHarnessArguments } from "../packages/cli/src/commands/harness/harness-parse.js";

const inspectKeys = [
  "subcommand",
  "root",
  "file",
  "mode",
  "json",
  "profile",
  "warmupSampleCount",
  "measuredSampleCount",
] as const;

describe("harness argument parser characterization", () => {
  it("returns inspect defaults and keeps returned property order", () => {
    const parsed = parseHarnessArguments([
      "harness",
      "inspect",
      "--file",
      "s.json",
    ]);
    expect(parsed).toEqual({
      subcommand: "inspect",
      root: cwd(),
      file: "s.json",
      mode: "simulate",
      json: false,
      profile: "local-repeat",
      warmupSampleCount: 3,
      measuredSampleCount: 10,
    });
    expect(Object.keys(parsed)).toEqual([...inspectKeys]);
  });

  it("returns replay defaults, including simulate mode", () => {
    const parsed = parseHarnessArguments([
      "harness",
      "replay",
      "--file",
      "s.json",
    ]);
    expect(parsed).toEqual({
      subcommand: "replay",
      root: cwd(),
      file: "s.json",
      mode: "simulate",
      json: false,
      profile: "local-repeat",
      warmupSampleCount: 3,
      measuredSampleCount: 10,
    });
    expect(Object.keys(parsed)).toEqual([...inspectKeys]);
  });

  it("returns benchmark defaults and omits unset output", () => {
    const parsed = parseHarnessArguments([
      "harness",
      "benchmark",
      "--profile",
      "calibration",
    ]);
    expect(parsed).toEqual({
      subcommand: "benchmark",
      root: cwd(),
      file: "",
      mode: "simulate",
      json: false,
      profile: "calibration",
      warmupSampleCount: 3,
      measuredSampleCount: 10,
    });
    expect(Object.keys(parsed)).toEqual([...inspectKeys]);
    expect(parsed).not.toHaveProperty("output");
  });

  it("accepts inspect, replay, and benchmark flags and keeps property order", () => {
    expect(
      parseHarnessArguments([
        "harness",
        "inspect",
        "--json",
        "--file",
        "scorecard.json",
        "--root",
        "/project",
      ]),
    ).toEqual({
      subcommand: "inspect",
      root: "/project",
      file: "scorecard.json",
      mode: "simulate",
      json: true,
      profile: "local-repeat",
      warmupSampleCount: 3,
      measuredSampleCount: 10,
    });

    const replay = parseHarnessArguments([
      "harness",
      "replay",
      "--file",
      "scorecard.json",
      "--mode",
      "strict",
      "--json",
      "--root",
      "/project",
    ]);
    expect(replay).toEqual({
      subcommand: "replay",
      root: "/project",
      file: "scorecard.json",
      mode: "strict",
      json: true,
      profile: "local-repeat",
      warmupSampleCount: 3,
      measuredSampleCount: 10,
    });
    expect(Object.keys(replay)).toEqual([...inspectKeys]);

    const benchmark = parseHarnessArguments([
      "harness",
      "benchmark",
      "--profile",
      "local-repeat",
      "--warmup",
      "1",
      "--samples",
      "2",
      "--output",
      "out.json",
      "--root",
      "/project",
      "--json",
    ]);
    expect(benchmark).toEqual({
      subcommand: "benchmark",
      root: "/project",
      file: "",
      mode: "simulate",
      json: true,
      profile: "local-repeat",
      warmupSampleCount: 1,
      measuredSampleCount: 2,
      output: "out.json",
    });
    expect(Object.keys(benchmark)).toEqual([...inspectKeys, "output"]);
  });

  it("accepts matrix-observation even though usage omits that profile", () => {
    expect(
      parseHarnessArguments([
        "harness",
        "benchmark",
        "--profile",
        "matrix-observation",
      ]),
    ).toMatchObject({
      subcommand: "benchmark",
      profile: "matrix-observation",
    });
  });

  it("keeps string flag values that do not start with --", () => {
    expect(
      parseHarnessArguments([
        "harness",
        "inspect",
        "--root",
        "-1",
        "--file",
        "a b",
      ]),
    ).toMatchObject({ root: "-1", file: "a b" });
  });

  it.each([
    ["+3", 3],
    ["08", 8],
    ["0x10", 16],
    ["1e2", 100],
    ["1.0", 1],
    [" 3", 3],
    ["0", 0],
    ["", 0],
  ])("parses numeric sample count %j as %i", (value, expected) => {
    expect(
      parseHarnessArguments([
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--warmup",
        value,
        "--samples",
        value,
      ]),
    ).toMatchObject({
      warmupSampleCount: expected,
      measuredSampleCount: expected,
    });
  });
});
