#### P1H.6 — continuous security audit

[Packages stabilization index](README.md)

Design is merged as PR #611
(https://github.com/vitala89/Intentloom/pull/611,
`52b34c8b202cb07ab30c4f3e991dbce3815510a4`). The approved contract is
[`docs/designs/p1h6-continuous-security-audit/SYSTEM_DESIGN.md`](../../designs/p1h6-continuous-security-audit/SYSTEM_DESIGN.md).
P1H.5 is fully implemented. Implementation is merged as PR #612
(https://github.com/vitala89/Intentloom/pull/612,
`b80614d5d65fbdbd9cbc4831a6593ead6b155280`). P1H.6 is fully
implemented. The measurements in the following paragraphs are the
design record from before that merge. P1H.7 design is merged as PR
#613 (`017cb370cf4329a96d723cd83721acbb175f1827`). P1H.7
implementation is merged as PR #614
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

On `2c0749dce9a31976195277971d6fb35fe663cd31`, `index.ts` measures
4,833 effective lines and 5,064 physical lines. The selected family is
lines 4364–4595 (224 effective, 232 physical):
`securityAuditReportPath`, `getSecurityAuditReport`, and
`runContinuousSecurityAudit`. The runner is 208 effective lines and
214 physical lines. The checks array inside it is 179 lines. That
function is above the 80-line hard limit. Moving it unchanged is not
accepted.

The proposed modules, all under `packages/application/src/security/`
and all estimated under 250 effective lines, are
`security-audit-report-store.ts` (34/37),
`security-audit-invariants.ts` (216/221), and
`continuous-security-audit.ts` (47/48). There is no
`security/index.ts` and no new package export-map key. No new module
imports `index.ts`. A simulated splice measures `index.ts` at 4,607
effective lines and 4,829 physical lines. Those figures are an
estimate, not an implementation result.

The store owns the path, the reader, and the existing write tail.
The invariants module owns the 25 literal passed checks, ids 2
through 26, and the three dynamic checks for network, policy
violations, and sandbox mode. The
orchestrator owns the score, the SHA-256 hash, protocol validation,
and the calls to the P1H.5 leaves. The static catalog stays a
module-level constant so it is not one oversized function. The
simulated orchestrator function is 35 effective lines. No
`quality-exceptions.json` change is required.

Invariant 27 still follows the violation count, including a
warn-and-critical finding whose comparison exit code is 0. Invariants
2 through 26 stay literal `passed` checks. The design does not turn
them into runtime probes. The health score and hash formulas stay.
The reader stays free of the orchestrator so P1H.7 can import it
later.

Import-only components stay two of size 3. Re-export components stay
sizes 4, 29, and 3. The new files must stay outside every component.
The approved implementation shape is one pull request that moves and
splits the family together. A persistence-only first pull request is
not the default, because it would leave the 208-line function in
place. Neither shape starts P1H.7.

##### P1H.6 implementation

Implemented from the merged design on baseline
`52b34c8b202cb07ab30c4f3e991dbce3815510a4` (PR #611). This slice is
PR #612 (https://github.com/vitala89/Intentloom/pull/612), on
`refactor/application-continuous-security-audit-p1h6`. The final
pull-request head was
`c86cf64309258deec7c4ba2d916d891943f02ec9`. It is merged as
`b80614d5d65fbdbd9cbc4831a6593ead6b155280`. P1H.7 design is merged
as PR #613 (`017cb370cf4329a96d723cd83721acbb175f1827`). P1H.7
implementation is merged as PR #614
(https://github.com/vitala89/Intentloom/pull/614,
`e07fddccbc771e415bc1d9056051edb9e00b4d58`). P1H is complete.

`securityAuditReportPath`, `getSecurityAuditReport`, and
`writeSecurityAuditReport` live in
`packages/application/src/security/security-audit-report-store.ts`
(34 effective lines, 37 physical lines). The path helper stays
private. The static catalog for ids 2 through 26 and the three
dynamic checks live in `security/security-audit-invariants.ts`
(221/227). `buildSecurityInvariantChecks` copies the static objects
before returning them. `runContinuousSecurityAudit` lives in
`security/continuous-security-audit.ts` (47/48) and is 35 effective
lines. The 208-line runner is not preserved under another name. No
new function exceeds 40 effective lines. No `security/index.ts` was
added. The package export map is unchanged.
`quality-exceptions.json` is unchanged.

`index.ts` named-re-exports `getSecurityAuditReport` and
`runContinuousSecurityAudit`. It value-imports the reader for
`getInteractiveWorkspaceState` and `syncLocalWorkspaceState`. It
keeps `evaluateProposalAgainstSandbox` and `securityFindingPath`. It
drops the value imports of `getSecurityPolicy`, `getSecurityBaseline`,
`getSandboxCapabilityPolicy`, and `checkSecurityPolicyAndBaseline`.
Those names remain package-root re-exports. The orchestrator imports
the four P1H.5 reads directly and still performs all four calls.
`validateContinuousSecurityAuditReport` is no longer used by the
barrel.

On this change, `index.ts` measures 4,607 effective lines and 4,829
physical lines, down 226 effective and 235 physical from 4,833 and
5,064. That matches the design simulation. The invariants file is
221/227 rather than the simulated 216/221 because of the copy helper.
All three files stay under the 250-line preference.

Import-only components stay two, each size 3. Re-export components
stay sizes 4, 29, and 3, with the same membership. The three audit
modules stay outside every component and do not import `index.ts`.
No P1H.5 module imports them. The locked cycle tests were not edited.

The move preserves the current report. Ids, titles, details, and
order stay. Ids 2 through 26 stay literal `passed` checks. Invariant
1 still follows `allowNetwork`. Invariant 27 still follows the
violation count, including the unpluralized
`1 policy violations detected` and a warn-and-critical finding whose
comparison exit code is 0. Invariant 28 still warns only when the
mode is `read-only`. The score and hash formulas stay. The reader
still returns null for a missing or rejected report and does not
recompute the score or hash. Those limitations stay until a separate
design changes them.

Hosted CI on the final head
`c86cf64309258deec7c4ba2d916d891943f02ec9` passed. CodeQL,
Governance, Desktop SEA Feasibility, Compatibility, and Harness
Performance Benchmark passed. The merge push of
`b80614d5d65fbdbd9cbc4831a6593ead6b155280` passed CodeQL,
Documentation, and Compatibility.
