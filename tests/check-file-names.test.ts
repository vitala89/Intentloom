import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import {
  checkExceptions,
  collectViolations,
  exceptionsBaseline,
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

  it("flags forbidden directories and allows the desktop shared layer", () => {
    const files = [
      "packages/core/src/utils/format.ts",
      "packages/core/src/Utils/format.ts",
      "apps/desktop/src/views/Inspect.tsx",
      "apps/desktop/src/design/components/Card.tsx",
      "tests/helpers/packed-cli.ts",
      "packages/cli/src/lib/run.ts",
      "apps/desktop/src/features/shared/theme.ts",
    ];
    expect(
      collectViolations([
        ...files,
        "apps/desktop/src/shared/theme.ts",
        "packages/core/src/session/session-store.ts",
      ])["forbidden-directory"],
    ).toEqual([
      "apps/desktop/src/design/components",
      "apps/desktop/src/features/shared",
      "apps/desktop/src/views",
      "packages/cli/src/lib",
      "packages/core/src/Utils",
      "packages/core/src/utils",
      "tests/helpers",
    ]);
  });

  it("allows eight loose package src files and flags the whole set at nine", () => {
    const root = "packages/core/src";
    const eight = Array.from(
      { length: 8 },
      (_, index) => `${root}/module-${index}.ts`,
    );
    expect(
      collectViolations([...eight, `${root}/index.ts`])["loose-file"],
    ).toEqual([]);
    const nine = [...eight, `${root}/module-8.ts`];
    expect(
      collectViolations([...nine, `${root}/index.ts`])["loose-file"],
    ).toEqual(nine.toSorted());
    const nested = `${root}/session/session-store.ts`;
    const rust = Array.from(
      { length: 20 },
      (_, index) => `apps/desktop/src-tauri/src/mod_${index}.rs`,
    );
    expect(
      collectViolations([...eight, nested, ...rust])["loose-file"],
    ).toEqual([]);
  });

  it("allows three directories below src and flags the fourth once", () => {
    const ok =
      "packages/application/src/neutron/mutation/review/neutron-mutation-review-diff.ts";
    const deep =
      "packages/application/src/neutron/mutation/review/extra/neutron-mutation-review-extra.ts";
    const deeper =
      "packages/application/src/neutron/mutation/review/extra/again/file.ts";
    expect(collectViolations([ok])["source-depth"]).toEqual([]);
    expect(collectViolations([ok, deep, deeper])["source-depth"]).toEqual([
      "packages/application/src/neutron/mutation/review/extra",
    ]);
  });

  it("requires a dotted test-kind suffix when the filename uses a kind word", () => {
    const violations = [
      "tests/subject-structure.test.ts",
      "tests/security-audit-structure-p1h6.test.ts",
      "tests/cli-schema-process.test.ts",
      "packages/application/src/session/session-topology.test.ts",
    ];
    expect(
      collectViolations([
        ...violations,
        "tests/repository-structure.architecture.test.ts",
        "tests/subject.structure.test.ts",
        "tests/subject.topology.test.tsx",
        "tests/subject-process-notes.ts",
        "packages/validator/src/engineering-assessment/architecture.ts",
        "tests/processor.test.ts",
      ])["test-kind-suffix"],
    ).toEqual(violations.toSorted());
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

  it("lets an over-limit src root shrink and rejects a new loose file", () => {
    const root = "packages/cli/src";
    const looseLegacy = Array.from(
      { length: 10 },
      (_, index) => `${root}/legacy-${index}.ts`,
    );
    const recorded = collectViolations(looseLegacy);
    const kept = looseLegacy.slice(1);
    expect(
      checkExceptions(
        collectViolations(kept),
        collectViolations(kept),
        recorded,
      ),
    ).toEqual([]);
    const looseAdded = `${root}/new-command.ts`;
    const next = collectViolations([...looseLegacy, looseAdded]);
    expect(checkExceptions(next, next, recorded)).toEqual([
      `loose-file: new exception is forbidden: ${looseAdded}`,
    ]);
  });

  it("fills checker rules the recorded exception list does not have yet", () => {
    const discovered = collectViolations([
      "packages/core/src/utils/format.ts",
      "packages/core/src/common.ts",
    ]);
    const recorded = {
      "milestone-code": [],
      "dumping-ground": [],
      "layer-suffix": [],
    };
    expect(exceptionsBaseline(null, discovered)).toEqual(discovered);
    expect(
      exceptionsBaseline(recorded, discovered)["forbidden-directory"],
    ).toEqual(["packages/core/src/utils"]);
    expect(exceptionsBaseline(recorded, discovered)["dumping-ground"]).toEqual(
      [],
    );
  });
});

describe("tracked source layout exceptions", () => {
  it("matches the grandfather list to the tracked tree", () => {
    const paths = execFileSync(
      "git",
      ["ls-files", "-z", "--", "packages", "apps", "tests"],
      { encoding: "utf8" },
    )
      .split("\0")
      .filter(Boolean);
    const exceptions = JSON.parse(
      readFileSync("docs/governance/file-name-exceptions.json", "utf8"),
    );
    expect(collectViolations(paths)).toEqual(exceptions);
  });
});
