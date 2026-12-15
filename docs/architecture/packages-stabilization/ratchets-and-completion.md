## 12. Architecture ratchets to add with P1B

[Packages stabilization index](README.md)

Add these in the first implementation PR, not in this documentation PR.
They guard decisions. They do not freeze an allowlist of every future file.

| Ratchet                       | What it locks                                                                                                                                   | What it must not do                                                                       |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Entrypoint no-growth          | `index.ts` effective lines stay ≤ 6,746 and physical lines stay ≤ 7,131, the measured baseline, which is tighter than the grandfathered ceiling | Do not raise the ceiling to make a slice fit                                              |
| File-cycle baseline           | The five components in section 5 remain the maximum. A new component fails.                                                                     | Do not rename files to escape the baseline                                                |
| Neutron topology              | Existing `tests/application-neutron-topology.test.ts` stays unchanged through P1                                                                | Do not copy it into a second Neutron test                                                 |
| Forbidden application imports | Fail on imports of CLI, daemon, MCP server, Desktop, React, or Tauri                                                                            | Do not flag `node:fs` or `node:path`                                                      |
| Public root exports           | The set of root export names is a superset of the names imported by CLI, daemon, and MCP today                                                  | Do not require a snapshot of every internal helper                                        |
| New-file budgets              | New application files use the existing 400 / 700 production budgets                                                                             | Do not add an exact-file allowlist that rejects a legitimate new module                   |
| Subpath keys                  | The twelve `package.json` export keys stay                                                                                                      | Targets may change only when the topology test's required symbols stay in the target file |

Cycle 5 stays as the recorded Neutron exception inside the topology test.
The no-growth ratchet should ignore that recorded component and fail if a
sixth component appears.

## 13. Other packages (not modified in P1A)

Reconciled with a fresh measurement of every `packages/*/src` tree on this
baseline. Application is 363 of the package source files and 47,292 of the
effective lines. The next largest trees are protocol and validator.

| Phase | Package                         | Files | Effective | Physical | Largest file (effective/physical)          | Follow-up after P1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----- | ------------------------------- | ----: | --------: | -------: | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1    | `@intentloom/application`       |   363 |    47,292 |   50,555 | `src/index.ts` 6,746/7,131                 | This plan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| P2    | `@intentloom/protocol`          |   128 |    17,101 |   18,763 | `src/index.ts` 3,827/4,100 after B4        | Design Revision 4 merged ([PR #727](https://github.com/vitala89/Intentloom/pull/727)): [protocol stabilization](../../designs/protocol-stabilization/SYSTEM_DESIGN.md). B0 merged ([PR #728](https://github.com/vitala89/Intentloom/pull/728)). B1 merged ([PR #729](https://github.com/vitala89/Intentloom/pull/729)). B2 merged ([PR #730](https://github.com/vitala89/Intentloom/pull/730)). B3 merged ([PR #731](https://github.com/vitala89/Intentloom/pull/731)). B4 lowers the barrel to 3,827/4,100 and adds `workflow-summary/workflow-summary-reports.ts` at 324/336 ([PR #733](https://github.com/vitala89/Intentloom/pull/733)). B5–B22 not started. Neutron stays R4B. No `neutron/index.ts`. |
| P3    | `@intentloom/validator`         |   107 |    15,471 |   16,342 | `src/index.ts` 844/878                     | Same barrel problem, smaller. Neutron layout stays as R4C.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| P4    | `intentloom` CLI                |    66 |     8,490 |    8,990 | `engineering-workspace-command.ts` 334/357 | `src/command.ts` is 171 lines now. The grandfathered ceiling still says 3,243/3,307 and is stale. Star re-export of application stays until P1's barrel is thin. Rendering ownership decision lands here.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| P5    | `@intentloom/daemon`            |    26 |     5,185 |    5,417 | `src/index.ts` 1,023/1,050                 | Ceiling in the exceptions file is 1,037/1,064, above the file. Replace `dist/` and deep `src/` imports with the root barrel or a stable subpath. `foundation-handlers.ts` is 497/518.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| P5    | `@intentloom/mcp-server`        |     6 |     1,104 |    1,173 | `src/index.ts` 583/613                     | Follows the application barrel. No transport logic moves into application.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| P6    | `@intentloom/core`              |     3 |       610 |      662 | `adoption.ts` 398/429                      | One adoption module. Split only when a second consumer needs a smaller import.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| P6    | `@intentloom/adapters`          |     1 |       399 |      420 | `src/index.ts` 399/420                     | Single file, under the hard ceiling, over the 250 preference.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| P6    | `@intentloom/evidence-analysis` |     1 |       739 |      777 | `src/index.ts` 739/777                     | Over the hard ceiling. Natural split is the summary family P1B already wraps.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| P6    | `@intentloom/evidence-git`      |     1 |       211 |      223 | `src/index.ts` 211/223                     | Within budget.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| P6    | `@intentloom/evidence-checker`  |     3 |       266 |      274 | `runner.ts` 190/195                        | Within budget.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| P6    | `@intentloom/evidence-provider` |    10 |     1,178 |    1,285 | `src/index.ts` 189/205                     | Within budget. Stays an adapter.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

P2–P6 do not start in the P1 implementation PRs.

## 14. Completion criteria

**P1A (this PR)** is complete when the plan is on a branch, the inventory
matches this baseline, validation below has been recorded, and a maintainer
can review it. It does not complete P1.

**P1 implementation** is complete only when all of the following are true:

- `index.ts` is a re-export barrel at or below 400 effective lines and 700
  physical lines, or a maintainer-accepted exception names the specific
  declarations still left and why another slice is unsafe.
- The file-cycle ratchet shows no component beyond the baseline in section 5,
  and the Approved Apply component no longer includes `index.ts`.
- `tests/application-neutron.topology.test.ts` still passes without edits
  that widen its allowlists.
- CLI, daemon, and MCP still typecheck against the root barrel with no
  removed export they import.
- `pnpm verify` passes.
- U4 and U5 are still unstarted.
- No slice mixed a behavior change into a move.

**P1 gate (2026-12-13):** all bullets above PASS on `main`
`843a0633d088ad16588a417fa84297c22535c1cc` after
[PR #725](https://github.com/vitala89/Intentloom/pull/725). The evidence
matrix is
[SYSTEM_DESIGN.md §32](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#32-p1-gate--final-stabilization-audit).
P1 is complete. P2 B0–B3 are merged. P2 B4 is in review. B5–B22, P3 through
P6, Undo U4, Desktop Undo U5, and AFS-6 stay unstarted.

## 15. What this PR does not do

- No production source move or edit.
- No ratchet test added yet (section 12 is the recommendation).
- No package publish, dependency install change, or hook change.
- No Neutron edit.
- No Undo U4 or Desktop Undo U5.
- No claim that P1 is finished.
