### P1I — transaction and lifecycle

[Packages stabilization index](README.md)

P1I.1 design is merged as PR #615
(`8bc9e07c74beb701adaae9e30dacb6aec252b58f`). The approved contract is
[`docs/designs/p1i1-generated-file-transaction/SYSTEM_DESIGN.md`](../../designs/p1i1-generated-file-transaction/SYSTEM_DESIGN.md).
The feasibility verdict is C: the package root keeps
`synchronizeGeneratedFiles` as the mode dispatcher, and the
generated-files commit lives in leaves that do not import
`index.ts`. Implementation is merged as PR #616
(https://github.com/vitala89/Intentloom/pull/616,
`b9201e9d480b34e453d08e1803f94e734d1e3f1f`). P1I.1 is complete.
`Plan`, `Change`, and `ChangeKind` live in
`packages/application/src/project-change.ts`. Measured with
`measureProductionSource`, `index.ts` is 3,760 effective lines and
3,956 physical lines, down from 4,547 and 4,769.
`generated-file/generated-file-transaction.ts` is 210 effective lines
and 219 physical lines. `generated-file-sync-declared.ts` stays 302
effective lines. Import-only cycles stay two components of size 3.
Re-export cycles stay three, sizes 4, 29, and 3. The new modules stay
outside every component. `quality-exceptions.json` and the twelve
package export-map keys are unchanged. The lifecycle move is the opened P1I.2 implementation. A following PR
moves `adoptProject`, `planProjectAdoption`, and `applyProjectAdoption`,
together with the Approved Apply import retarget that removes `index.ts`
from cycle 1. That following slice is P1I.3. Its design is merged as PR #620
(`e93f6b9efdba11d1dd1cd98ed7072a801595320b`) in
[`docs/designs/p1i3-existing-project-adoption/SYSTEM_DESIGN.md`](../../designs/p1i3-existing-project-adoption/SYSTEM_DESIGN.md).
Implementation A is merged as PR #621
(https://github.com/vitala89/Intentloom/pull/621,
`527ab7f14fc199bc77d21c7e823b4cc2d5c3d926`). Implementation B, the
Approved Apply type-import retarget, is merged as PR #622
(https://github.com/vitala89/Intentloom/pull/622,
`d6b7d4955f2e58780c1ea2afe134f3217ad3fe86`). P1I.3 is complete.
P1J design PR #623 is merged (https://github.com/vitala89/Intentloom/pull/623, `8a44e342f4001bbdc7d7196f66200269af0689b7`). The design document keeps its design-stage proposal wording. The approved implementation decision is Option C and is open for review, not merged. Current measurements are in the P1J section. P1 is not complete. Undo U4 and Desktop Undo U5 have not started.

#### P1I.2 — project lifecycle

Design is merged as PR #617
(https://github.com/vitala89/Intentloom/pull/617,
`e3585e8eb5f4b58bb42482e249430654375dee5b`) in
[`docs/designs/p1i2-project-lifecycle/SYSTEM_DESIGN.md`](../../designs/p1i2-project-lifecycle/SYSTEM_DESIGN.md).
The approved verdict is **B+C**: leaf-owned lifecycle contracts and
operations, with one composition-root binding for
`synchronizeGeneratedFiles`. The public `syncProject` wrapper stays on
`index.ts` and passes that dispatcher into `executeProjectSync`. The
lifecycle leaves do not import `index.ts`.

Measured with `measureProductionSource`, `index.ts` is 2,561 effective
lines and 2,736 physical lines, down from 3,760 and 3,956. The largest
new modules are `doctor-project.ts` at 234 effective lines and
`desired-generated-state.ts` at 227. `doctor-ownership.ts` was above
250 before the header checks moved to `doctor-generated-headers.ts`
(95 effective lines), which is the contingency named in the approved
design. No new function exceeds 80 effective lines. The widest
orchestrator, `doctorProject`, is 62. Import-only cycles stay the same
two components of size 3. Re-export cycles stay the same three
components of sizes 4, 29, and 3. The new modules are absent from every
component. `quality-exceptions.json` and the twelve package export-map
keys are unchanged. Public lifecycle names and `syncProject`'s
three-parameter signature stay. `adoptProject` stays in `index.ts` and
calls the extracted leaves. Ordinary sync does not enter Approved
Apply. P1J, Undo U4, and Desktop Undo U5 have not started. The
implementation pull request is #618
(https://github.com/vitala89/Intentloom/pull/618) and is merged as
`1d8d55cbfd89792272d4d4c00512aa09465ed23d`. P1I.2 is complete.

Prerequisites: P1C and P1D merged, Approved Apply tests green on `main`,
and a diff that contains no assertion edits. Those prerequisites were
met before this implementation. The three structure tests that pinned
the previous `index.ts` size now pin 2,561 effective lines and 2,736
physical lines. Their SCC membership arrays are unchanged.

#### P1I.3 — existing project adoption

Design is merged as PR #620
(https://github.com/vitala89/Intentloom/pull/620,
`e93f6b9efdba11d1dd1cd98ed7072a801595320b`) in
[`docs/designs/p1i3-existing-project-adoption/SYSTEM_DESIGN.md`](../../designs/p1i3-existing-project-adoption/SYSTEM_DESIGN.md).
The approved verdict is **B**: leaf-owned generated-file onboarding and
governance adoption, with the public `adoptProject` wrapper passing
`syncProject` into the generated-file leaf. `planProjectAdoption` and
`applyProjectAdoption` move. `planPackUpdate` stays on `index.ts`. The
two workflows do not share a write path.

Implementation A is merged as PR #621
(https://github.com/vitala89/Intentloom/pull/621,
`527ab7f14fc199bc77d21c7e823b4cc2d5c3d926`). Measured with
`measureProductionSource`, `index.ts` is 1,878 effective lines and 2,034
physical lines, down from 2,561 and 2,736. The new modules live in
`packages/application/src/project-adoption/` and stay outside every SCC.
`quality-exceptions.json` and the twelve package export-map keys are
unchanged. Implementation A does not edit `approved-apply-baseline.ts`,
`generated-file-sync-declared.ts`, or `approved-apply-engine.ts`.

Implementation B retargets those two type imports and is merged as
PR #622 (https://github.com/vitala89/Intentloom/pull/622,
`d6b7d4955f2e58780c1ea2afe134f3217ad3fe86`). P1I.3 is complete. `approved-apply-baseline.ts`
imports `FileSystem` from `host-file-system.ts`.
`generated-file-sync-declared.ts` imports `FileSystem` from
`host-file-system.ts`, `Plan` from `project-change.ts`, and
`PostWriteValidationResult`, `TransactionOptions`, `TransactionResult`,
and `TransactionStage` from `generated-file/transaction-contracts.ts`.
Neither file imports `index.ts`. `approved-apply-engine.ts` is unchanged
and still imports `synchronizeGeneratedFiles` from the barrel. Measured
import-only membership is only the Neutron mutation trio. Measured
re-export membership is sizes 4, 27, and 3: the extension-update quartet,
the previous barrel component without `approved-apply-baseline.ts` and
without `generated-file-sync-declared.ts`, and the unchanged Neutron
trio. `index.ts` and `approved-apply-engine.ts` remain in the size-27
component. No new component appeared. The retarget does not change
runtime behavior. At the P1I.3b merge, `index.ts` remained 1,878
effective lines and 2,034 physical lines. P1J design PR #623 is merged
(https://github.com/vitala89/Intentloom/pull/623,
`8a44e342f4001bbdc7d7196f66200269af0689b7`). The design document keeps
its design-stage proposal wording. The approved implementation decision
is Option C and is open for review, not merged. Current measurements
are in the P1J section. P1 is not complete. Undo U4 and Desktop Undo U5
have not started.
