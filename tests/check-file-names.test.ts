import { describe, expect, it } from "vitest";
import {
  checkExceptions,
  collectViolations,
} from "../scripts/check-file-names.mjs";

describe("tracked file naming policy", () => {
  it.each(["w2", "N3", "p1k6", "p1k", "r4a", "h9", "#618", "slice5", "pr618"])(
    "recognizes the milestone segment %s in files and directories",
    (code) => {
      const directory = `tests/neutron-${code}`;
      const file = `${directory}/runtime_${code}.test.ts`;
      expect(
        collectViolations([file, `${directory}/session.test.ts`])[
          "milestone-code"
        ],
      ).toEqual([directory, file]);
    },
  );

  it("allows version strings, longer words, and paths outside the scan", () => {
    expect(
      collectViolations([
        "tests/v1-compatibility-contract.test.ts",
        "tests/fixtures/workspace-states.v1.json",
        "apps/example/v2.10.3/sha256-parser.ts",
        "packages/core/src/n3context.ts",
        "docs/roadmap/w2.md",
      ]),
    ).toEqual(collectViolations([]));
  });

  it.each([
    "apps/desktop/e2e/workspace.test.ts",
    "apps/desktop/src/l10n-copy.ts",
    "apps/desktop/src/s3-adapter.ts",
    "apps/desktop/src/d3-chart.ts",
    "apps/desktop/src/w3c-trace.ts",
    "apps/desktop/src/h264-encoder.ts",
    "apps/desktop/src/h265-encoder.ts",
    "apps/desktop/src/p256-signature.ts",
    "apps/desktop/src/p384-signature.ts",
    "apps/desktop/src/P521-signature.ts",
  ])("allows the technical segment in %s", (path) => {
    expect(collectViolations([path])["milestone-code"]).toEqual([]);
  });

  it("still rejects a milestone segment beside a technical segment", () => {
    const file = "apps/desktop/e2e/foo-w3.ts";
    expect(collectViolations([file])["milestone-code"]).toEqual([file]);
  });

  it("checks bare file basenames and keeps meaningful role suffixes", () => {
    const names = [
      "utils",
      "util",
      "helpers",
      "helper",
      "common",
      "misc",
      "shared",
      "manager",
      "managers",
      "service",
      "services",
      "processor",
      "processors",
      "handlers",
    ].map((name) => `apps/desktop/src/${name}.rs`);
    expect(
      collectViolations([
        ...names,
        "apps/desktop/src/shared/index.ts",
        "tests/helpers/packed-cli.ts",
        "packages/daemon/src/neutron/session/neutron-session-handlers.ts",
      ])["dumping-ground"],
    ).toEqual(names.toSorted());
  });

  it("checks CLI and fixtures suffixes in the restricted layers", () => {
    const blocked = [
      "packages/application/src/foundation/foundation-cli.ts",
      "packages/core/src/workspace-fixtures.json",
      "packages/protocol/src/workspace-cli.d.ts",
      "packages/validator/src/workspace-fixtures.test.ts",
    ];
    expect(
      collectViolations([
        ...blocked,
        "packages/application/scripts/bootstrap-cli.mjs",
        "packages/cli/src/workspace-cli.ts",
        "tests/workspace-fixtures.ts",
      ])["layer-suffix"],
    ).toEqual(blocked);
  });
});

describe("file name exceptions", () => {
  const legacy = "packages/core/src/common.ts";
  const added = "packages/core/src/helpers.ts";
  const baseline = collectViolations([legacy]);

  it("keeps existing exceptions and allows removals after a rename", () => {
    const afterRename = collectViolations([
      "packages/core/src/workspace-contracts.ts",
    ]);
    expect(checkExceptions(baseline, baseline, baseline)).toEqual([]);
    expect(checkExceptions(afterRename, afterRename, baseline)).toEqual([]);
    expect(checkExceptions(afterRename, baseline, baseline)).toEqual([
      `dumping-ground: remove stale exception: ${legacy}`,
    ]);
  });

  it("rejects new violations and rejects replacing an old exception with a new one", () => {
    const violations = collectViolations([added]);
    expect(
      checkExceptions(violations, collectViolations([]), baseline),
    ).toEqual([`dumping-ground: rename: ${added}`]);
    expect(checkExceptions(violations, violations, baseline)).toEqual([
      `dumping-ground: new exception is forbidden: ${added}`,
    ]);
  });
});
