#### P1H.5 — security policy and sandbox

[Packages stabilization index](README.md)

Design is merged as PR #608
(https://github.com/vitala89/Intentloom/pull/608,
`1d0611070b02c5e9f0f0e2816a0f560fbf18c18e`). The approved contract is
[`docs/designs/p1h5-security-policy-sandbox/SYSTEM_DESIGN.md`](../../designs/p1h5-security-policy-sandbox/SYSTEM_DESIGN.md).
P1H.4 is fully implemented. P1H.5a is merged as PR #609
(`7589c6ccff5d79d1f8c6e5de34d2f521ea3caa6e`). P1H.5b is merged as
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

On `7a77db52753360f0029cd266d8c95eb78c34995c`, `index.ts` measures
5,102 effective lines and 5,362 physical lines. The selected family is
lines 4353–4660 (279 effective, 308 physical): `securityPolicyPath`,
`getSecurityPolicy`, `writeSecurityPolicy`, `securityBaselinePath`,
`getSecurityBaseline`, `updateSecurityBaseline`,
`checkSecurityPolicyAndBaseline`, `sandboxCapabilityPolicyPath`,
`getSandboxCapabilityPolicy`, `writeSandboxCapabilityPolicy`, and
`evaluateProposalAgainstSandbox`.

The proposed modules, all under `packages/application/src/security/`
and all estimated under 250 effective lines, are `security-policy.ts`
(48/52), `security-baseline.ts` (49/54),
`security-policy-evaluation.ts` (83/93),
`sandbox-capability-policy.ts` (52/56), and
`sandbox-proposal-evaluation.ts` (84/92). There is no
`security/index.ts` and no new package export-map key. No new module
imports `index.ts`. A simulated splice measures `index.ts` at 4,833
effective lines and 5,064 physical lines.

`getSecurityAuditReport`, `runContinuousSecurityAudit`, and
`securityAuditReportPath` stay in `index.ts` for P1H.6. Audit calls
policy read, baseline read, sandbox policy read, and comparison.
`reviewWorkspaceProposal` stays and calls sandbox evaluation.
`runContinuousSecurityAudit` remains 208 effective lines. The design
does not split it and does not edit `quality-exceptions.json`.
`checkSecurityPolicyAndBaseline` is 74 effective lines and
`evaluateProposalAgainstSandbox` is 78. Both stay whole.

Policy persistence and baseline persistence do not import each other.
Comparison imports both and `listSecurityFindings`. Sandbox evaluation
imports sandbox policy only. Known weaknesses, including prefix
matches, unused stored fields, and the fact that evaluation does not
contain execution, are preserved. Mitigations need a separate Design
First review.

Import-only components stay two of size 3. Re-export components stay
sizes 4, 29, and 3. The new files must stay outside every component.
The approved implementation order, if split, is policy, baseline, and
comparison, then sandbox policy and evaluation. Those two slices do
not depend on each other. One implementation pull request is also
allowed. Neither starts P1H.6.

##### P1H.5a — policy, baseline, and comparison

Implemented from the merged design, section 21 stage P1H.5a, on
baseline `1d0611070b02c5e9f0f0e2816a0f560fbf18c18e` (PR #608). This
slice is PR #609 (https://github.com/vitala89/Intentloom/pull/609).
It is merged as `7589c6ccff5d79d1f8c6e5de34d2f521ea3caa6e`.
P1H.5b has since merged, so this slice is no longer the end of P1H.5.

`securityPolicyPath`, `getSecurityPolicy`, and `writeSecurityPolicy`
moved to `packages/application/src/security/security-policy.ts`.
`securityBaselinePath`, `getSecurityBaseline`, and
`updateSecurityBaseline` moved to
`packages/application/src/security/security-baseline.ts`. The baseline
module imports `listSecurityFindings` from the finding store.
`checkSecurityPolicyAndBaseline` moved to
`packages/application/src/security/security-policy-evaluation.ts` and
imports `getSecurityPolicy`, `getSecurityBaseline`, and
`listSecurityFindings`. Both path helpers stay private to their
modules and are not package-root exports. No new module imports
`index.ts`. Policy persistence and baseline persistence do not import
each other. No `security/index.ts` was added. The package export map
is unchanged. `quality-exceptions.json` is unchanged.

`index.ts` named-re-exports the five public functions. It value-imports
`getSecurityPolicy`, `getSecurityBaseline`, and
`checkSecurityPolicyAndBaseline` for `runContinuousSecurityAudit`. It
drops the `listSecurityFindings` value import and keeps
`securityFindingPath` for `runLocalSecurityAdapters`. Sandbox policy,
sandbox evaluation, audit, workspace review, Approved Apply, the
finding store, and SARIF import stay where they were.

On this change, `index.ts` measures 4,952 effective lines and 5,194
physical lines, down 150 effective and 168 physical from 5,102 and
5,362. That matches the design's posture-slice estimate. The new
modules measure 48/52, 49/54, and 83/93. All stay under the 250-line
preference and the 400 / 700 hard limits.
`checkSecurityPolicyAndBaseline` remains 74 effective lines and 83
physical lines, under the 80-line function hard limit.

Import-only components stay two, each size 3: Approved Apply
(`approved-apply-baseline.ts`, `generated-file-sync-declared.ts`,
`index.ts`) and the recorded Neutron mutation component. Re-export
components stay sizes 4, 29, and 3, with the same membership. The
three new modules, the three earlier security modules,
`host-file-system.ts`, `project-path.ts`, the P1H.1 memory modules,
`agent-session/agent-session.ts`, and the six skill modules stay
outside every component. The locked cycle tests were not edited.

The move preserves the current policy and baseline behavior. A missing
or invalid policy still falls back to default enforcement `warn` and
the four rules in order: critical fail, high fail, medium warn, low
ignore. The fallback `projectId` is still `options.projectId` or
`project-local`, and `updatedAt` is still generated for that fallback.
A failed policy write still throws and leaves the stored file in
place. A missing or invalid baseline still returns null. Baseline
update still hashes `JSON.stringify` of the id-sorted finding array
with lowercase SHA-256, stores every finding state, and replaces
`createdAt`. Comparison is still by finding id. The first matching
rule still wins. A `warn` rule on a critical finding still adds a
violation without setting exit code 3. Dismissed, accepted-risk, and
remediated findings are still skipped. The stored baseline hash is
still not verified on read. Those limitations stay until a separate
design changes them.

Focused coverage is `tests/security-policy-baseline-p1h5a.test.ts`
plus the existing security, CLI, workspace, and cycle suites: 13
files, 157 tests passed. Existing assertions were not rewritten.
Local `pnpm verify` passed: typecheck, oxlint, Prettier, Vitest 361
files / 3132 passed / 3 skipped, build, and `git diff --check`. The
implementation pull request is #609
(https://github.com/vitala89/Intentloom/pull/609) and is merged as
`7589c6ccff5d79d1f8c6e5de34d2f521ea3caa6e`.

##### P1H.5b — sandbox policy and evaluation

Implemented from the merged design, section 21 stage P1H.5b, on
baseline `7589c6ccff5d79d1f8c6e5de34d2f521ea3caa6e` (PR #609). P1H.5a
is merged. This slice is PR #610
(https://github.com/vitala89/Intentloom/pull/610). It is merged as
`2c0749dce9a31976195277971d6fb35fe663cd31`. P1H.5 is fully
implemented. P1H.6 implementation is merged as PR #612
(https://github.com/vitala89/Intentloom/pull/612,
`b80614d5d65fbdbd9cbc4831a6593ead6b155280`).

`sandboxCapabilityPolicyPath`, `getSandboxCapabilityPolicy`, and
`writeSandboxCapabilityPolicy` moved to
`packages/application/src/security/sandbox-capability-policy.ts`.
`evaluateProposalAgainstSandbox` moved to
`packages/application/src/security/sandbox-proposal-evaluation.ts`
and imports `getSandboxCapabilityPolicy` from the policy module. The
path helper stays private and is not a package-root export. No new
module imports `index.ts`. The sandbox modules do not import policy,
baseline, or the finding store. No `security/index.ts` was added. The
package export map is unchanged. `quality-exceptions.json` is
unchanged.

`index.ts` named-re-exports the three public functions. It
value-imports `getSandboxCapabilityPolicy` for
`runContinuousSecurityAudit` and `evaluateProposalAgainstSandbox` for
`reviewWorkspaceProposal`. The P1H.5a value imports stay.
`securityFindingPath` stays for `runLocalSecurityAdapters`. Audit,
workspace review, workspace apply, Approved Apply, Neutron mutation,
and the extension sandbox are unchanged.

On this change, `index.ts` measures 4,833 effective lines and 5,064
physical lines, down 119 effective and 130 physical from 4,952 and
5,194. That matches the design estimate for the sandbox slice after
P1H.5a. The new modules measure 52/56 and 84/92.
`evaluateProposalAgainstSandbox` remains 78 effective lines, under
the 80-line function hard limit. The violation loop was not rewritten.

Import-only components stay two, each size 3: Approved Apply
(`approved-apply-baseline.ts`, `generated-file-sync-declared.ts`,
`index.ts`) and the recorded Neutron mutation component. Re-export
components stay sizes 4, 29, and 3, with the same membership. The two
sandbox modules and the earlier P1H modules stay outside every
component. The locked cycle tests were not edited.

The move preserves sandbox behavior. A missing, unreadable, malformed,
or validator-rejected policy still falls open to mode `proposal-only`,
path rules `src/` then `.aif/` (write allowed, delete denied), command
prefixes `pnpm test`, `pnpm lint`, and `git diff`, and
`allowNetwork: false`. Writes still validate before creating the
parent directory and still store pretty JSON with a trailing newline.
Caller timestamps are not replaced. Read-only mode still inserts its
exact violation first and still continues. `proposal.actions` still
wins over `proposal.changes`, including an empty actions array. Path
and command checks remain string prefixes, including the inherited
`src/../secret` and `pnpm test; rm -rf /` matches. `allowArgs` is
still stored and not enforced. Network violations still require
`networkAccess === true` while `allowNetwork` is false. Evaluation
still does not execute a proposal or gate Approved Apply, Neutron
mutation, or workspace apply. `reviewWorkspaceProposal` still copies
`allowed` into `readyToApply`. Audit still reads the sandbox policy
for invariants 1 and 28.

Focused coverage is `tests/security-sandbox-policy-p1h5b.test.ts` and
`tests/security-sandbox-evaluation-p1h5b.test.ts` plus the existing
security, CLI, workspace, and cycle suites: 14 files, 163 tests
passed. Existing assertions were not rewritten. Local `pnpm verify`
passed: typecheck, oxlint, Prettier, Vitest 363 files / 3143 passed /
3 skipped, build, and `git diff --check`. The implementation pull
request is #610 (https://github.com/vitala89/Intentloom/pull/610)
and is merged as
`2c0749dce9a31976195277971d6fb35fe663cd31`.
