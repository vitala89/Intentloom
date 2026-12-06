#### P1H.4 — security findings and SARIF import

[Packages stabilization index](README.md)

Design is merged as PR #605
(https://github.com/vitala89/Intentloom/pull/605,
`6a9d0d26015caa857c19d0d22415904d832ad818`). The approved contract is
[`docs/designs/p1h4-security-findings-sarif/SYSTEM_DESIGN.md`](../../designs/p1h4-security-findings-sarif/SYSTEM_DESIGN.md).
P1H.3 is fully implemented. P1H.4a finding store and coverage is
merged as PR #606 (`ec951f32246ad0c94a145f520dc1862d9592c72e`).
P1H.4b SARIF import is merged as PR #607
(`7a77db52753360f0029cd266d8c95eb78c34995c`). P1H.4 is fully
implemented. P1H.5 design is merged as PR #608
(`1d0611070b02c5e9f0f0e2816a0f560fbf18c18e`). P1H.5a is merged as PR
#609 (`7589c6ccff5d79d1f8c6e5de34d2f521ea3caa6e`). P1H.5b is merged as
PR #610 (`2c0749dce9a31976195277971d6fb35fe663cd31`). P1H.5 is fully
implemented. P1H.6 design is merged as PR #611
(https://github.com/vitala89/Intentloom/pull/611,
`52b34c8b202cb07ab30c4f3e991dbce3815510a4`). P1H.6 implementation is
merged as PR #612
(https://github.com/vitala89/Intentloom/pull/612,
`b80614d5d65fbdbd9cbc4831a6593ead6b155280`). P1H.6 is fully
implemented. P1H.7 design is merged as PR #613
(`017cb370cf4329a96d723cd83721acbb175f1827`). P1H.7 implementation is merged as PR #614
(https://github.com/vitala89/Intentloom/pull/614,
`e07fddccbc771e415bc1d9056051edb9e00b4d58`). P1H is complete.
P1I.1 design is merged as PR #615
(`8bc9e07c74beb701adaae9e30dacb6aec252b58f`). Implementation is merged
as PR #616 (https://github.com/vitala89/Intentloom/pull/616,
`b9201e9d480b34e453d08e1803f94e734d1e3f1f`). P1I.1 is complete.
P1I.2 design is merged as PR #617
(`e3585e8eb5f4b58bb42482e249430654375dee5b`). Implementation is merged as PR #618
(https://github.com/vitala89/Intentloom/pull/618,
`1d8d55cbfd89792272d4d4c00512aa09465ed23d`). P1I.2 is complete. P1I.3 design is merged as PR #620
(`e93f6b9efdba11d1dd1cd98ed7072a801595320b`). Implementation A, the
adoption extraction, is merged as PR #621
(https://github.com/vitala89/Intentloom/pull/621,
`527ab7f14fc199bc77d21c7e823b4cc2d5c3d926`). Implementation B, the
Approved Apply type-import retarget, is merged as PR #622
(https://github.com/vitala89/Intentloom/pull/622,
`d6b7d4955f2e58780c1ea2afe134f3217ad3fe86`). P1I.3 is complete.
Measured import-only cycles are the Neutron mutation trio only.
Measured re-export cycles are sizes 4, 27, and 3. `index.ts` measured 1,878 effective lines and 2,034 physical lines
before the P1J implementation. No runtime behavior changed. P1J design
PR #623 is merged (https://github.com/vitala89/Intentloom/pull/623,
`8a44e342f4001bbdc7d7196f66200269af0689b7`). The design document keeps
its design-stage proposal wording. The approved implementation decision
is Option C and is open for review, not merged. Current measurements
are in the P1J section. P1 is not complete. Undo U4 and Desktop Undo U5
have not started.

On `911b229af00fcde54d8861af83a56e7e61df0902`, `index.ts` measures
5,339 effective lines and 5,620 physical lines. The selected family is
lines 4115–4383 (247 effective, 269 physical): `securityFindingPath`,
`getSecurityFinding`, `listSecurityFindings`,
`dismissSecurityFinding`, `acceptSecurityRisk`, `isObjectRecord`,
`importSarifSecurityReport`, and `getSecurityCoverageReport`.

The proposed modules, all under `packages/application/src/security/`
and all estimated under 250 effective lines, are
`security-finding-store.ts` (113/118), `sarif-security-import.ts`
(121/134), and `security-coverage.ts` (43/48). There is no
`security/index.ts` and no new package export-map key. No new module
imports `index.ts`. A simulated splice of the move, before Prettier,
measures `index.ts` at 5,101 effective lines and 5,363 physical lines.

`correlateSecurityFindings` and `runLocalSecurityAdapters` stay in
`index.ts`. Adapters import `securityFindingPath` from the store.
Policy and baseline stay in `index.ts` and import
`listSecurityFindings`. `runContinuousSecurityAudit` does not call the
adapters. Coverage moves because it only aggregates the finding list.

`importSarifSecurityReport` remains 106 effective lines. The design
keeps that function intact and records the 80-line function debt
instead of editing `quality-exceptions.json`. SARIF ids stay
`sarif-finding-<counter>` for one call. Repeated imports overwrite
those files. A failure after the first write leaves the earlier file
in place. Stored trust class stays `verified-evidence`. Those
behaviors are preserved. Mitigations need a separate Design First
review.

Import-only components stay two of size 3. Re-export components stay
sizes 4, 29, and 3, with the membership locked by
`tests/application-inception-cycle.test.ts`. The new files must stay
outside every component, together with `host-file-system.ts`, the
P1H.1 memory modules, `agent-session/agent-session.ts`, and the six
skill modules.

The approved implementation order, if split, is the finding store and
coverage, then SARIF import. One implementation PR is also allowed by
the design. Neither starts P1H.5.

##### P1H.4a — finding store and coverage

Implemented from the merged design, section 20 stage P1H.4a, on
baseline `6a9d0d26015caa857c19d0d22415904d832ad818` (PR #605). This
slice is merged as PR #606
(`ec951f32246ad0c94a145f520dc1862d9592c72e`).

`securityFindingPath`, `getSecurityFinding`, `listSecurityFindings`,
`dismissSecurityFinding`, and `acceptSecurityRisk` moved to
`packages/application/src/security/security-finding-store.ts`.
`getSecurityCoverageReport` moved to
`packages/application/src/security/security-coverage.ts`. Coverage
imports `listSecurityFindings` from the store. The path helper is a
module export and is not a package-root export. `index.ts` re-exports
the five public names. It keeps value imports of `listSecurityFindings`
and `securityFindingPath` because `importSarifSecurityReport`,
`runLocalSecurityAdapters`, `updateSecurityBaseline`, and
`checkSecurityPolicyAndBaseline` still call them. No `security/index.ts`
was added. The package export map is unchanged.
`quality-exceptions.json` is unchanged.

On this change, `index.ts` measures 5,211 effective lines and 5,484
physical lines, down 128 effective and 136 physical from 5,339 and
5,620. The design's P1H.4a estimate was 5,209 and 5,483. The finding
store measures 113 effective and 118 physical lines. The coverage
module measures 43 effective and 48 physical lines. Both match the
design's mechanical splice. Both new files stay under the 250-line
preference and the 400 / 700 hard limits.

Import-only components stay two, each size 3: Approved Apply and the
recorded Neutron mutation component. Re-export components stay sizes
4, 29, and 3, with the same membership. The two security modules,
`host-file-system.ts`, `project-path.ts`, the P1H.1 memory modules,
`agent-session/agent-session.ts`, and the six skill modules stay
outside every component. The locked cycle tests were not edited.

Finding files stay at `.aif/security/findings/<id>.json` through
`inside`. Missing, malformed, and validator-rejected reads still
return null. Path traversal still throws before the read. Listing
still uses `fs.list(root)`, the findings prefix, `localeCompare`
order, and exact severity and state filters. Dismissal and risk
acceptance still write pretty JSON with a trailing newline, do not
create parent directories, and leave the other metadata field in
place. Coverage remains a derived read model. SARIF import, local
adapters, policy, and baseline stay in `index.ts` and still see the
stored findings. Known limitations, including partial SARIF writes,
the `verified-evidence` label, restarting ids, and caller-supplied
`approvedBy`, are unchanged.

Focused coverage is `tests/security-finding-store-p1h4a.test.ts` plus
the existing security, CLI, Neutron read-only, and cycle suites: 8
files, 118 tests passed. Existing assertions were not rewritten.
Local `pnpm verify` passed: typecheck, oxlint, Prettier, Vitest 359
files / 3115 passed / 3 skipped, build, and `git diff --check`. The
implementation pull request is #606
(https://github.com/vitala89/Intentloom/pull/606) and is merged as
`ec951f32246ad0c94a145f520dc1862d9592c72e`.

##### P1H.4b — SARIF import

Implemented from the merged design, section 20 stage P1H.4b, on
baseline `ec951f32246ad0c94a145f520dc1862d9592c72e` (PR #606). This
slice is merged as PR #607
(`7a77db52753360f0029cd266d8c95eb78c34995c`). P1H.4 is fully
implemented. P1H.5 design is proposed as PR #608 and is not approved.

`isObjectRecord` and `importSarifSecurityReport` moved to
`packages/application/src/security/sarif-security-import.ts`. The
helper stays private to that module and is not a package-root export.
The importer imports `securityFindingPath` from the finding store. It
does not import `index.ts`. The finding store does not import the
SARIF module. `index.ts` re-exports `importSarifSecurityReport` and
does not keep a local value import of it. The value imports of
`listSecurityFindings` and `securityFindingPath` remain for
`runLocalSecurityAdapters`, `updateSecurityBaseline`, and
`checkSecurityPolicyAndBaseline`. No `security/index.ts` was added.
The package export map is unchanged. `quality-exceptions.json` is
unchanged.

On this change, `index.ts` measures 5,102 effective lines and 5,362
physical lines, down 109 effective and 122 physical from 5,211 and
5,484. The design's P1H.4b estimate was 5,101 and 5,363. The SARIF
module measures 121 effective and 134 physical lines, matching the
design's mechanical splice. It stays under the 250-line preference
and the 400 / 700 hard limits.

`importSarifSecurityReport` remains 106 effective lines and 117
physical lines. That exceeds the 80-line function hard limit in
`docs/governance/CODE_QUALITY_STANDARDS.md` section 4.
`scripts/production-file-metrics.mjs` checks file size only, so the
move passes that check. The merged design, section 8, keeps the
function intact because splitting the parse-and-write loop would hide
the partial-write order. This plan records the debt instead of adding
a `quality-exceptions.json` entry. Owner: Application maintainers.
Review trigger: the next behavior change to
`importSarifSecurityReport`.

Import-only components stay two, each size 3: Approved Apply and the
recorded Neutron mutation component. Re-export components stay sizes
4, 29, and 3, with the same membership. The three security modules,
`host-file-system.ts`, `project-path.ts`, the P1H.1 memory modules,
`agent-session/agent-session.ts`, and the six skill modules stay
outside every component. The locked cycle tests were not edited.

The move preserves the current SARIF parser. Invalid JSON still throws
`malformed SARIF JSON document`. A missing `runs` array still throws
`invalid SARIF structure: missing runs array`. Non-object runs and
results are skipped. Scanner, rule id, and title fallbacks stay
`sarif-scanner`, `SARIF-RULE`, and `SARIF Finding`. Severity mapping
is unchanged, including `critical` stored as `info` and a missing
level stored as `medium`. `secretLikePath` still redacts only the
evidence URI, the snippet, and the title. Scanner names, rule ids,
and plain secret values that are not secret-like paths stay as
written. Evidence URIs are not canonicalized to the project root.
Finding ids still restart at `sarif-finding-1` on every call, so a
repeated import overwrites those files, including a dismissed or
accepted-risk finding. Stored trust class stays `verified-evidence`.
Pretty JSON with a trailing newline is unchanged. A later validation
failure or filesystem write failure leaves earlier finding files in
place. That differs from the clean-abort sentence in ADR-0027 and
stays documented until a separate design changes it. An empty import
still returns a valid result and writes nothing.

Focused coverage is `tests/sarif-security-import-p1h4b.test.ts` plus
the existing security, CLI, Neutron read-only, and cycle suites: 9
files, 129 tests passed. Existing assertions were not rewritten.
Local `pnpm verify` passed: typecheck, oxlint, Prettier, Vitest 360
files / 3126 passed / 3 skipped, build, and `git diff --check`. The
implementation pull request is #607
(https://github.com/vitala89/Intentloom/pull/607) and is merged as
`7a77db52753360f0029cd266d8c95eb78c34995c`.
