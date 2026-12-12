# Packages stabilization

This directory is the packages stabilization program (P1–P6). An agent can
read the phase it needs without opening the rest. The previous single file,
[`PACKAGES_STABILIZATION_PLAN.md`](../PACKAGES_STABILIZATION_PLAN.md), remains
as a pointer so existing links keep resolving.

The phase text moved unchanged from that file. Headings stayed. Relative
links gained one directory level so they still resolve from this directory.
Where a slice file still says a later slice has not started, or that an
already merged slice is open, that sentence is the wording from when the
slice was written. Current status is the table below and
[program status](program-status.md). Present repository state is
[`PROJECT_STATE.md`](../../../PROJECT_STATE.md).

P1K.13 is not part of this split. Its design stays in
[the remaining application barrel design](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md).

## Status

| Phase  | Status                                                                                                                | Record                                                                                                                                                             |
| ------ | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1A    | Merged (PR #557). The audit does not move code.                                                                       | [Program status](program-status.md) and the audit files below                                                                                                      |
| P1B    | Merged (PR #558).                                                                                                     | [Conformance summary leaf](conformance-summary-leaf.md)                                                                                                            |
| P1C    | Merged (PR #559).                                                                                                     | [Host filesystem port](host-filesystem-port.md)                                                                                                                    |
| P1D    | Merged (PR #560).                                                                                                     | [Pure path checks](pure-path-checks.md)                                                                                                                            |
| P1E    | Complete. E.3 and E.5 recorded a zero baseline and opened no pull request.                                            | [Filesystem import retarget](filesystem-import-retarget.md)                                                                                                        |
| P1F    | Complete. F.4 found the directory already in place and opened no pull request.                                        | [Family directory moves](family-directory-moves.md)                                                                                                                |
| P1G    | Complete. G.3 design is PR #591 and the implementation is PR #596.                                                    | [Import direction](import-direction-cycles.md)                                                                                                                     |
| P1H    | Complete.                                                                                                             | [Index group leaves](index-group-leaves.md)                                                                                                                        |
| P1H.1  | Complete. Design PR #597, implementation PR #598.                                                                     | [Persistent memory](persistent-memory.md)                                                                                                                          |
| P1H.2  | Complete. Design PR #599, implementation PR #600.                                                                     | [Agent session](agent-session.md)                                                                                                                                  |
| P1H.3  | Complete. Design PR #601. Implementations PR #602, PR #603, and PR #604.                                              | [Skill catalog and proposals](skill-catalog-proposals.md)                                                                                                          |
| P1H.4  | Complete. Design PR #605. Implementations PR #606 and PR #607.                                                        | [Security findings and SARIF](security-findings-sarif.md)                                                                                                          |
| P1H.5  | Complete. Design PR #608. Implementations PR #609 and PR #610.                                                        | [Security policy and sandbox](security-policy-sandbox.md)                                                                                                          |
| P1H.6  | Complete. Design PR #611, implementation PR #612.                                                                     | [Continuous security audit](continuous-security-audit.md)                                                                                                          |
| P1H.7  | Complete. Design PR #613, implementation PR #614.                                                                     | [Interactive workspace read model](interactive-workspace-read-model.md)                                                                                            |
| P1I    | Complete. I.1 PR #616, I.2 PR #618, I.3 PR #621 and PR #622.                                                          | [Transaction and lifecycle](transaction-and-lifecycle.md)                                                                                                          |
| P1J    | Merged. Design PR #623, implementation PR #626.                                                                       | [Legacy Neutron helpers](legacy-neutron-helpers.md)                                                                                                                |
| P1K.1  | Merged (PR #628).                                                                                                     | [Profile store](profile-store.md)                                                                                                                                  |
| P1K.2  | Merged (PR #629).                                                                                                     | [Program status](program-status.md)                                                                                                                                |
| P1K.3  | Merged (PR #630).                                                                                                     | [Program status](program-status.md)                                                                                                                                |
| P1K.4  | Merged (PR #634).                                                                                                     | [Program status](program-status.md)                                                                                                                                |
| P1K.5  | Merged (PR #635).                                                                                                     | [Program status](program-status.md)                                                                                                                                |
| P1K.6  | Merged (PR #636).                                                                                                     | [Program status](program-status.md)                                                                                                                                |
| P1K.7  | Merged. Design PR #637, implementation PR #638.                                                                       | [Program status](program-status.md)                                                                                                                                |
| P1K.8  | Merged (PR #639).                                                                                                     | [Program status](program-status.md)                                                                                                                                |
| P1K.9  | Merged. Design PR #640, implementation PR #643.                                                                       | [Program status](program-status.md)                                                                                                                                |
| P1K.10 | Merged. Design PR #644, implementation PR #646, test-quality closure PR #648.                                         | [Program status](program-status.md)                                                                                                                                |
| P1K.11 | Merged. Design PR #649, implementation PR #650.                                                                       | [Program status](program-status.md)                                                                                                                                |
| P1K.12 | Merged. Design PR #651, implementation PR #655.                                                                       | [Program status](program-status.md)                                                                                                                                |
| P1K.13 | Workspace composition bindings merged in [PR #717](https://github.com/vitala89/Intentloom/pull/717).                  | [Implementation and merge evidence](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#2822-implementation-record-and-post-merge-reconciliation)      |
| P1K.14 | Merged in [PR #719](https://github.com/vitala89/Intentloom/pull/719).                                                 | [Approved Apply Dispatcher design gate](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#29-p1k14-approved-apply-dispatcher--design-first-gate)     |
| P1K.15 | Closed by reconciliation with [PR #709](https://github.com/vitala89/Intentloom/pull/709). No separate implementation. | [P1K.15 closure](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#301-p1k15-reconciliation)                                                         |
| P1K.16 | Design proposed. Implementation awaits Owner approval.                                                                | [Adoption import retarget](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#30-p1k15-closure-and-p1k16-adoption-import-retarget--design-first-gate) |
| P1K.17 | Deferred.                                                                                                             | [Program status](program-status.md)                                                                                                                                |
| P2     | Not started. Protocol barrel split.                                                                                   | [Other packages](ratchets-and-completion.md)                                                                                                                       |
| P3     | Not started. Validator barrel split.                                                                                  | [Other packages](ratchets-and-completion.md)                                                                                                                       |
| P4     | Not started. A separate maintainer brief may name CLI work. Do not start it from project state.                       | [Other packages](ratchets-and-completion.md)                                                                                                                       |
| P5     | Not started. Daemon and MCP server.                                                                                   | [Other packages](ratchets-and-completion.md)                                                                                                                       |
| P6     | Not started. Core, adapters, and evidence packages.                                                                   | [Other packages](ratchets-and-completion.md)                                                                                                                       |

## Audit record

These files hold the P1A audit. They are not later implementation slices.

| Part                                                                  | File                                                       |
| --------------------------------------------------------------------- | ---------------------------------------------------------- |
| Program status, including P1K.2 through P1K.17                        | [program-status.md](program-status.md)                     |
| Sections 1 to 4. Baseline, constraints, inventory, application barrel | [baseline.md](baseline.md)                                 |
| Sections 5 to 10. Dependency graph through proposed topology          | [dependency-and-ownership.md](dependency-and-ownership.md) |
| Section 11 introduction, and what is not a single pull request        | [ordered-slices.md](ordered-slices.md)                     |
| Sections 12 to 15. Ratchets, other packages, completion               | [ratchets-and-completion.md](ratchets-and-completion.md)   |
| Appendix A. Per-file inventory                                        | [per-file-inventory.md](per-file-inventory.md)             |
| Appendix B. Measurement commands                                      | [measurement-commands.md](measurement-commands.md)         |

## Audit follow-up slices

AFS-1 is complete (PR #700). AFS-2 is next in the
[audit follow-up sequence](audit-follow-up-slices.md).
