# Packages architecture stabilization (P1–P6)

[Packages stabilization index](README.md)

**Present state (2026-12-30):** P1 is complete. P1A through P1K.17 have
merged. The final implementation is
[PR #725](https://github.com/vitala89/Intentloom/pull/725) at `843a063`.
The gate audit is
[SYSTEM_DESIGN.md §32](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#32-p1-gate--final-stabilization-audit).
P2A design Revision 4 is merged
([PR #727](https://github.com/vitala89/Intentloom/pull/727)). B0
private protocol value helpers merged
([PR #728](https://github.com/vitala89/Intentloom/pull/728) as
`d128df1`). B1 lifecycle contracts merged
([PR #729](https://github.com/vitala89/Intentloom/pull/729) as
`a6e65b6`). B2 workflow contracts merged
([PR #730](https://github.com/vitala89/Intentloom/pull/730) as
`9e007d6`). B3 workflow transition report merged
([PR #731](https://github.com/vitala89/Intentloom/pull/731) as
`88951ba`). B4 workflow reports merged
([PR #733](https://github.com/vitala89/Intentloom/pull/733) as
`981d902d`). B5 engineering conformance merged
([PR #734](https://github.com/vitala89/Intentloom/pull/734) as
`2b5ea351`). B5 condition-precedence correction merged
([PR #735](https://github.com/vitala89/Intentloom/pull/735) as
`87771a63`). B6 workspace conversation merged
([PR #736](https://github.com/vitala89/Intentloom/pull/736) as
`528216c9`). B7 security finding merged
([PR #737](https://github.com/vitala89/Intentloom/pull/737) as
`34a8595`). CI-O6 evaluation merged
([PR #752](https://github.com/vitala89/Intentloom/pull/752) as
`1717b903`). B8 security adapter extraction merged
([PR #753](https://github.com/vitala89/Intentloom/pull/753) as
`3e4b74c0`). B9 security policy and baseline extraction merged
([PR #754](https://github.com/vitala89/Intentloom/pull/754) as
`2da599bc`). B10 sandbox and continuous audit extraction merged
([PR #756](https://github.com/vitala89/Intentloom/pull/756) as
`a4698717`). B11 persistent memory extraction merged
([PR #757](https://github.com/vitala89/Intentloom/pull/757) as
`f70b8103`). B12 agent session extraction merged
([PR #758](https://github.com/vitala89/Intentloom/pull/758) as
`75239a48`). B13 delegation extraction merged
([PR #759](https://github.com/vitala89/Intentloom/pull/759) as
`eca3790f`). B14 context retrieval extraction merged
([PR #760](https://github.com/vitala89/Intentloom/pull/760) as
`278d19aa`). B15 task checkpoint and semantic ranking extraction
merged ([PR #761](https://github.com/vitala89/Intentloom/pull/761)
as `3bfc0c94`). B16 skill proposal, evaluation, mutation plan,
and procedural memory extraction merged
([PR #762](https://github.com/vitala89/Intentloom/pull/762) as
`9bba0a16`). B17 task summary and skill catalog extraction merged
([PR #763](https://github.com/vitala89/Intentloom/pull/763) as
`c8aa48b4`). B18 Timeline, Doctor, and Inspect extraction merged
([PR #765](https://github.com/vitala89/Intentloom/pull/765) as
`2b91be75`). B19 Daemon Info, Project Diff, and Quality
extraction merged
([PR #769](https://github.com/vitala89/Intentloom/pull/769) as
`6cc35131`). B20 Security Audit and Memory extraction merged
([PR #775](https://github.com/vitala89/Intentloom/pull/775) as
`991380de`). B21 Conformance, Workflow Summary, Session Get, and
Approved Apply extraction merged as
[PR #776](https://github.com/vitala89/Intentloom/pull/776)
(`f1a6511c`). B22 dispatcher extraction merged as
[PR #777](https://github.com/vitala89/Intentloom/pull/777)
(`491bf600`). S1 export map merged as
[PR #778](https://github.com/vitala89/Intentloom/pull/778)
(`86eaadfe`). R1 application import retargeting merged as
[PR #779](https://github.com/vitala89/Intentloom/pull/779)
(`220e71bf`). R2 validator import retargeting merged as
[PR #780](https://github.com/vitala89/Intentloom/pull/780)
(`04c02902`). R3 test import retargeting merged as
[PR #781](https://github.com/vitala89/Intentloom/pull/781)
(`8dd0372f`). R4 CLI and daemon import retargeting merged as
[PR #782](https://github.com/vitala89/Intentloom/pull/782)
(`11a362cd`). L1 adoption layout merged as
[PR #783](https://github.com/vitala89/Intentloom/pull/783)
(`332072cb`). L2 foundation layout merged as
[PR #784](https://github.com/vitala89/Intentloom/pull/784)
(`1cab08f6`). L3 inception layout merged as
[PR #785](https://github.com/vitala89/Intentloom/pull/785)
(`afaffea0`). L4 harness layout merged as
[PR #786](https://github.com/vitala89/Intentloom/pull/786)
(`4a4a62a9`). L5 extension layout merged as
[PR #787](https://github.com/vitala89/Intentloom/pull/787)
(`e7b6aaa5`). L6 workspace layout merged as
[PR #788](https://github.com/vitala89/Intentloom/pull/788)
(`655486b6`). L7 final layout merged as [PR #789](https://github.com/vitala89/Intentloom/pull/789).
P2 is complete. P3 design merged as PR #790. P3.B0 merged as PR #791.
P3.B1 merged as PR #792. P3.B2 merged as PR #793. P3.B3 merged as
PR #794. P3.S1 merged as PR #795. P3.R1 merged as PR #796. P3.R2 merged as PR #797.
P3.L1 foundation layout merged as PR #798. P3.L2 inception layout
merged as PR #799. P3.L3 harness layout
merged as PR #800. P3.L4 extension layout
merged as PR #801. P3.L5 singleton layout
merged as PR #802. The P3 gate audit merged as
[PR #803](https://github.com/vitala89/Intentloom/pull/803)
on `61860ad0`. P3 is complete. The P4 CLI design merged as
[PR #804](https://github.com/vitala89/Intentloom/pull/804)
on `58dd242f`. C0 merged as
[PR #805](https://github.com/vitala89/Intentloom/pull/805) on
`edfb9802`. C1 merged as
[PR #806](https://github.com/vitala89/Intentloom/pull/806) on
`28025c20`. C2 merged as
[PR #807](https://github.com/vitala89/Intentloom/pull/807) on
`25a958c9`. C3 merged as
[PR #808](https://github.com/vitala89/Intentloom/pull/808) on
`2cf781b3`. C4.1 merged as
[PR #809](https://github.com/vitala89/Intentloom/pull/809) on
`3f82f5ae`. C4.2 merged as
[PR #810](https://github.com/vitala89/Intentloom/pull/810) on
`c550abd9`. C4.3 merged as
[PR #811](https://github.com/vitala89/Intentloom/pull/811) on
`2fefbe88`. C4.4 merged as
[PR #812](https://github.com/vitala89/Intentloom/pull/812) on
`65a7947d`. C4.5 merged as
[PR #813](https://github.com/vitala89/Intentloom/pull/813) on
`1fdfa2a4`. C4.6 merged as
[PR #814](https://github.com/vitala89/Intentloom/pull/814) on
`c4bde45d`. C4.7 merged as PR #815 on `42a6f534`.
Evidence is recorded in
[CLI stabilization §25](../../designs/cli-stabilization/SYSTEM_DESIGN.md#25-c47-proposal-command-decomposition-evidence).
Skill Mutation Plan Integrity design is proposed and is not
implementation. Remaining C4 families, C5, P5, P6,
Undo U4, Desktop Undo U5, and AFS-6 have not started. The narrative below is
chronological history. Sentences such as “P1 is not complete” describe
the program at that point in the sequence, not the present state.

Context: the early code in `packages/` was written by AI coding agents on
purpose without instructions, rules or architecture guidance, as an
experiment in how agents behave on their own. This program fixes the
resulting mistakes, such as the oversized application barrel with unrelated
responsibilities and the import cycles. It is also the second half of that
experiment: the same kind of work, done by agents under the current rules,
Design First, and file and function budgets. See the project stage section
in the [README](../../../README.md#project-stage).

Status history: **P1A audit merged** (PR #557,
`ded6e0a7031d31f3181e22d0495418552aa60745`). **P1B** extracts the six
conformance summary operations into
`packages/application/src/project-conformance-summaries.ts` and is merged
(PR #558, `5dac7f0556498949eb2ab33fae6e89e3cbdcfb68`). **P1C** extracts the
host filesystem port and adapters into
`packages/application/src/host-file-system.ts` and is merged (PR #559,
`762f979890f90a8064de756cd038195bb49646ef`). **P1D** extracts
`secretLikePath`, `inside`, and `projectRelativePaths` into
`packages/application/src/project-path.ts` and is merged (PR #560,
`7713318aa0390cad0ecb2e0313422ba0f66ae6bb`). At that point P1 was not
complete.
**P1E.1** retargets Engineering Quality filesystem-port imports onto
`host-file-system.ts` and is merged (PR #561,
`d64eebadf099019c26cb806a3f814de8ace1d7c5`). **P1E.2** measured the
Foundation family and found no filesystem-port imports through the
application root. That result is merged as PR #574
(`7596ebd156661d245eb3c7d84375ba828de10bab`). **P1E.3** measured the
inception family and found no filesystem-port imports through the
application root, so no inception PR was opened. **P1E.4** retargets
existing-project Adoption filesystem-port imports onto
`host-file-system.ts` and is merged (PR #575,
`55f1ea362a359424e603764d9ec969535747851a`). **P1E.5** measured the
extension family and found no filesystem-port imports through the
application root, so no extension PR was opened. **P1E.6** retargets the
one Harness filesystem-port import onto `host-file-system.ts` and is
merged (PR #576, `0d4159b9623e65a5236ce8a9c7c225331765df83`). **P1E.7**
retargets Feature Intent filesystem-port imports onto
`host-file-system.ts` and is merged (PR #577,
`5db19ba962882ca2bd1bd0b36195564d9d3d13c0`). **P1E.8** retargets
Bounded Execution filesystem-port imports onto `host-file-system.ts`
and is merged (PR #578,
`3700abeadca7dc3274a4529058a7dc6c560b0cc2`). **P1E.9** retargets
Continuous Loop filesystem-port imports onto `host-file-system.ts`
and is merged (PR #579,
`6742cd3be1c61d79301b8a13cb3dec13ef044064`). P1E is complete.
**P1F.1** moves the Feature Intent family into
`packages/application/src/feature-intent/` and is merged (PR #580,
`2451dc01faac9c12ece874c13bf3fe1918e86f9f`). **P1F.2** moves the
Harness family into `packages/application/src/harness/` and is merged
(PR #581, `e44f24fe282a186d662ee8b71cfa16cecd37bc05`). **P1F.3**
moves Extension Inspection modules into
`packages/application/src/extension-inspection/` and is merged (PR #582,
`14e86cd85292ba7e0fa4854824cdade14835d2e4`). **P1F.4** found the
Engineering Assessment directory already in place, so no PR was opened.
**P1F.5** moves the Bounded Execution read side into
`packages/application/src/bounded-execution/` and is merged (PR #583,
`e14a5b67bf342e06ae83a55010acf76327e8a0f3`). **P1F.6** moves the
Continuous Loop read side into
`packages/application/src/continuous-loop/` and is merged (PR #584,
`6d94862b58046a5126048fc8dea1ffd60e882fb9`). **P1F.7** moves Foundation
modules that sit outside the two Foundation cycles into
`packages/application/src/foundation/` and is merged (PR #585,
`aff1dd52cd66f437e5a20b5b08a658af83b0e9a2`). **P1F.8** moves Inception
modules that sit outside the viewmodel cycle into
`packages/application/src/inception/` and is merged (PR #586,
`d647c6ec25b21e758fa83ae04d6a31b75bc94ecb`). **P1G.1** moves
`InceptionSummary` into
`packages/application/src/inception/inception-summary-types.ts` so
`inception-viewmodel.ts` no longer imports `inception.ts`. That slice
is merged as PR #587
(`a6234a4d20c208a34be301b468f2d3774640b1a9`). **P1G.2** moves
`FoundationScaffoldFileRow` into
`packages/application/src/foundation/foundation-scaffold-file-row-types.ts`
so the workspace viewmodel no longer imports the client viewmodel.
That slice is merged as PR #588
(`6bbfb988ee6f4f4b686d60e7ffd3a26ecc2b3103`). **P1G.3** design is
merged as PR #591
(`454cd7736abe37fe1f2e39c472f8e6a7e0d3d0e3`). The implementation moves
`FoundationUnderstanding` and `getFoundationWorkshop` onto leaf modules
and is merged as PR #596
(`488067af1d39a614e718660944c7f3ae030b1be7`). **P1H.1** design is
merged as PR #597
(`eeda24d7bfba504d5ea6c7a781a6a054117a8a15`). The approved contract is
[`docs/designs/p1h1-persistent-memory/SYSTEM_DESIGN.md`](../../designs/p1h1-persistent-memory/SYSTEM_DESIGN.md).
Implementation is merged as PR #598
(`5f7917c1cef0997f6947932aa2f8f4186ac2decc`). **P1H.2** design is
merged as PR #599
(`ff7cb79329f403220aa4b369eede4cb8f06e591b`). The approved contract is
[`docs/designs/p1h2-agent-session/SYSTEM_DESIGN.md`](../../designs/p1h2-agent-session/SYSTEM_DESIGN.md).
Implementation is merged as PR #600
(`efce5db2b40d1f350df43d38b4b97d1ccd5c2736`). **P1H.3** design is merged
as PR #601
(`6b387a34c221f967a15ef670d53bea9b76e40828`). The approved contract is
[`docs/designs/p1h3-skill-catalog-proposals/SYSTEM_DESIGN.md`](../../designs/p1h3-skill-catalog-proposals/SYSTEM_DESIGN.md).
P1H.3a catalog read is merged as PR #602
(`460b81efd1e81f5b24a22e11d3af4680c8f28aad`). P1H.3b proposal store
and evaluation is merged as PR #603
(`f116d199a0783870806e8c8660d90385c106f8e1`). P1H.3c skill mutation
and procedural memory is merged as PR #604
(`911b229af00fcde54d8861af83a56e7e61df0902`). P1H.3 is fully
implemented. P1H.4 design is merged as PR #605
(`6a9d0d26015caa857c19d0d22415904d832ad818`). P1H.4a finding store
and coverage is merged as PR #606
(`ec951f32246ad0c94a145f520dc1862d9592c72e`). P1H.4b SARIF import is
merged as PR #607
(`7a77db52753360f0029cd266d8c95eb78c34995c`). P1H.4 is fully
implemented.
P1H.5 design is merged as PR #608
(`1d0611070b02c5e9f0f0e2816a0f560fbf18c18e`). P1H.5a policy, baseline,
and comparison is merged as PR #609
(`7589c6ccff5d79d1f8c6e5de34d2f521ea3caa6e`). P1H.5b sandbox policy
and evaluation is merged as PR #610
(`2c0749dce9a31976195277971d6fb35fe663cd31`). P1H.5 is fully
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
Measured re-export cycles are sizes 4, 27, and 3. P1J design PR #623 is
merged (https://github.com/vitala89/Intentloom/pull/623,
`8a44e342f4001bbdc7d7196f66200269af0689b7`). The design document keeps
its design-stage proposal wording. The approved implementation decision
is Option C. `index.ts` measures 1,804 effective lines and 1,953
physical lines, down from 1,878 and 2,034. The leaf
`workspace/legacy-subagent-task-record.ts` measures 92 effective lines
and 100 physical lines and is outside every SCC. No runtime behavior
changed. The implementation is merged as PR #626
(https://github.com/vitala89/Intentloom/pull/626,
`5efc30a0ae21525312425e69ef82ccd30e138c8a`). Symlink following and
caller-supplied task-id traversal inside the project root remain documented
security limitations; they were not fixed by P1. At that point P1 was not
complete.
The remaining-barrel completion design is
[`docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md`](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md),
merged as PR #627 (https://github.com/vitala89/Intentloom/pull/627,
`1abb80e1e5c7fdcb3a16c14b2897a6a6549446c9`). P1K.1 moved
`createProfile`, `getProfile`, and `listProfiles` to
`packages/application/src/memory/profile-store.ts`. While that
implementation was open as PR #628
(https://github.com/vitala89/Intentloom/pull/628), measurements with
`measureProductionSource` showed `index.ts` at 1,751 effective lines and
1,896 physical lines, down from 1,804 and 1,953. The leaf was 66
effective lines and 72 physical lines and outside every SCC. The
moved functions stayed at 17, 14, and 27 effective lines. Measured
import-only SCC membership was `[3]`. Measured re-export SCC membership
was `[4, 27, 3]`, with the same members. P1K.1 then merged (PR #628,
`e808234d2f51d3664871f9ab294e6e7ec6c05fc8`). P1K.2 is merged (PR #629,
`b4d0ed69690408764988ca57cf4845f373410c4c`). P1K.3 is merged (PR #630,
`952555df6daa2affaf17e61151e8a0fe21c3cc60`). P1K.4 is merged (PR #634,
`65bba16250c3c98b851254c007c2b238394a6b7f`). After P1K.4, `index.ts` measures
1,388 effective and 1,483 physical lines; the checkpoint leaf is 188 effective
and 212 physical lines. P1K.5 is merged (PR #635,
`eacf825947545d0ebadc60b1f8fb09e5ba82413e`). After P1K.5, `index.ts` measures
1,279 effective and 1,365 physical lines; the semantic-ranking leaf is 153
effective and 163 physical lines. P1K.6 bounded project context extraction is merged (PR #636,
`dbea5baf79af002a203e62ba9609c8a67c87662c`). P1K.7 Design First is merged (PR
#637, `4a4c5046e238119d60bf905f3db5c79b146c6a99`). P1K.7 security adapter
execution is merged (PR #638,
`4a949b0fdecf57e785ed437ace6576918a38eee6`). After P1K.7, `index.ts`
measures 965 effective and 1,023 physical lines; six security-adapter leaves
measure 29–122 effective lines. P1K.8 workspace conversation extraction is merged (PR #639,
`d8c5f2c5c4c06e86bf6f04d4014bcf6e68f066db`). After P1K.8, `index.ts`
measures 857 effective and 903 physical lines; the conversation leaf measures
129 effective and 142 physical lines. Import-only SCC membership remains
`[3]`. Re-export SCC membership remains `[4, 27, 3]` with the same members.
P1K.9 workspace proposal lifecycle extraction is merged (PR #643,
`800716340e22a92240ab5d769f5e347f0363c1e4`). Design First is merged as PR #640;
section 24.10 owner matrix sign-off was not recorded at merge (process exception).
After P1K.9, measured `index.ts` is 793 effective and 831 physical lines;
`workspace-proposal-lifecycle.ts` is 122 effective and 134 physical lines.
Import-only SCC membership remains `[3]`; re-export SCC membership remains
`[4, 27, 3]`. P1K.10 Design First (section 25) is merged (PR #644,
`26dfe51e56f8b37972dd167e71c6fa55e4920f85`). Section 25.17 was accepted on
2026-11-28 13:20 Europe/Berlin after that merge. P1K.10 implementation
is merged (PR #646, `fecace86f4baf4a532d4cdd358f2cfc1e4c74cf3`). It extracts
project root and timeline. Measured `index.ts` is 742 effective and 777
physical lines; `project-root.ts` is 64 effective and 69 physical lines.
At 2026-11-28 15:14 Europe/Berlin the Project Owner authorized that
implementation under section 25.17. The statement is later than the merge
and is not backdated. P1K.10 test-quality closure is merged (PR #648,
`39ee6e847c3c0053710f9726519b1769b458bd80`). P1K.11 design is merged
(PR #649, `c72168aacb806acca05270d4720d45d7586a1b4e`). Section 26.17 was
accepted at 2026-11-29 13:31:01 Europe/Berlin. Main verification of that
SHA succeeded. Implementation was authorized separately at 2026-11-29
13:46 Europe/Berlin. It extracts `planFeature` into
`feature-intent/plan-feature.ts`. Measured `index.ts` is 675 effective
and 710 physical lines; the leaf is 68 effective and 69 physical lines.
SCC membership remains `[3]` import-only and `[4, 27, 3]` re-export
inclusive. P1K.11 implementation is merged (PR #650,
`23f5176f31586518cb4d0825bdb7b3dbae682729`). Main verification succeeded:
Documentation [46288457468](https://github.com/vitala89/Intentloom/actions/runs/46288457468),
CodeQL [46288457443](https://github.com/vitala89/Intentloom/actions/runs/46288457443),
Compatibility [46288457515](https://github.com/vitala89/Intentloom/actions/runs/46288457515).
P1K.12 Pack Update Planning design is merged (PR #651,
`a787faf0524414b63a4e65ad0335bb07bd65aa3d`, 2026-12-02 23:20:06
Europe/Berlin). The Project Owner accepted section 27.17 after that merge.
The Compatibility workflow changes in PR #651 are an accepted scope
deviation. Main verification of `a787faf` succeeded and made the conditional
implementation authorization effective. The extraction merged as PR #655
(`89fbcd7c7656be0d6a37b06f1b70b575f19b2749`, 2026-12-03 22:02 Europe/Berlin).
Stage A is `a677ac769776a379cd003ef5e08a2cc51c194ba8`. The production
move is `da8e74927a53ce1f4bf388d3e34ee4030aa10c78`. Measured `index.ts` is
629 effective and 659 physical lines; `plan-pack-update.ts` is 52 effective
and 57 physical lines. `planPackUpdate` is 38 effective and 41 physical
lines. SCC membership remains `[3]` import-only and `[4, 27, 3]` re-export
inclusive, with the same members as section 8.1. The leaf stays outside
both. Compatibility on `89fbcd7` did not fully pass: five jobs passed,
including `pnpm test`, and `macos-latest / Node 24` was cancelled with
runner id 0 and no steps. That job is not counted as a pass. PR #657
(`3d641e4`) is documentation only, and main at that time passed
Documentation, CodeQL, and all six Compatibility jobs. The P1K.13 design
merged in PR #658 (`7911573`) and was corrected in PR #661. The
[Owner authorization and implementation record](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#2818-owner-approval-matrix)
govern the extraction merged in
[PR #717](https://github.com/vitala89/Intentloom/pull/717)
(`49d272e32a78805ba21c5a9c76f17b8bfb1e32ef`), with Documentation,
CodeQL, and all six Compatibility jobs green. The
[P1K.14 Option B design](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#29-p1k14-approved-apply-dispatcher--design-first-gate)
was approved by the Project Owner on 2026-12-12 against
`35dde9ce3418b4aaf05277f8aaf528ecdc113f89`. Its implementation merged in
[PR #719](https://github.com/vitala89/Intentloom/pull/719)
(`aea531da5380cc0831152fba93b0be60a956b15e`). P1K.15 is closed by
reconciliation with AFS-4c, PR #709. The Project Owner approved the P1K.16 design on 2026-12-12 against
`b90303cf1b7bc5c67652ca288afc95a057ef94ba`. The implementation merged in
[PR #721](https://github.com/vitala89/Intentloom/pull/721)
as squash `323f9d9`.
[PR #723](https://github.com/vitala89/Intentloom/pull/723)
merged the reviewed tree onto the recovery branch.
[PR #722](https://github.com/vitala89/Intentloom/pull/722)
merged the function-scoped `no-shadow` correction as `8c7522e`.
Do not revert that implementation.
The P1K.17 export-only design is
[section 31](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#31-p1k17-export-only-application-barrel--design-first-gate).
The Project Owner approved it against `dadeb8ac8bebedbd00b6ff84b538dfe38d22fa9c`.
Implementation merged in
[PR #725](https://github.com/vitala89/Intentloom/pull/725)
as `843a0633d088ad16588a417fa84297c22535c1cc`. The P1 gate audit PASSed in
[section 32](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#32-p1-gate--final-stabilization-audit).
P1 is complete. Section 14 records that closure. P2A design Revision 4
merged on PR #727. B0 merged as
[PR #728](https://github.com/vitala89/Intentloom/pull/728). B1 merged as
[PR #729](https://github.com/vitala89/Intentloom/pull/729). B2 merged as
[PR #730](https://github.com/vitala89/Intentloom/pull/730). B3 merged as
[PR #731](https://github.com/vitala89/Intentloom/pull/731). B4 merged as
[PR #733](https://github.com/vitala89/Intentloom/pull/733). B5 merged as
[PR #734](https://github.com/vitala89/Intentloom/pull/734)
(`2b5ea351`). B5 condition-precedence correction merged as
[PR #735](https://github.com/vitala89/Intentloom/pull/735)
(`87771a63`). B6 merged as
[PR #736](https://github.com/vitala89/Intentloom/pull/736)
(`528216c9`). B7 merged as
[PR #737](https://github.com/vitala89/Intentloom/pull/737)
(`34a8595`). CI-O6 merged as
[PR #752](https://github.com/vitala89/Intentloom/pull/752)
(`1717b903`). B8 merged as
[PR #753](https://github.com/vitala89/Intentloom/pull/753)
(`3e4b74c0`). B9 merged as
[PR #754](https://github.com/vitala89/Intentloom/pull/754)
(`2da599bc`). B10 merged as
[PR #756](https://github.com/vitala89/Intentloom/pull/756)
(`a4698717`). B11 merged as
[PR #757](https://github.com/vitala89/Intentloom/pull/757)
(`f70b8103`). B12 merged as
[PR #758](https://github.com/vitala89/Intentloom/pull/758)
(`75239a48`). B13 merged as
[PR #759](https://github.com/vitala89/Intentloom/pull/759)
(`eca3790f`). B14 merged as
[PR #760](https://github.com/vitala89/Intentloom/pull/760)
(`278d19aa`). B15 merged as
[PR #761](https://github.com/vitala89/Intentloom/pull/761)
(`3bfc0c94`). B16 merged as
[PR #762](https://github.com/vitala89/Intentloom/pull/762)
(`9bba0a16`). B17 merged as
[PR #763](https://github.com/vitala89/Intentloom/pull/763)
(`c8aa48b4`). B18 merged as
[PR #765](https://github.com/vitala89/Intentloom/pull/765)
(`2b91be75`). B19 merged as
[PR #769](https://github.com/vitala89/Intentloom/pull/769)
(`6cc35131`).
B20 Security Audit and Memory extraction merged as
[PR #775](https://github.com/vitala89/Intentloom/pull/775)
(`991380de`). B21 Conformance, Workflow Summary, Session Get, and
Approved Apply extraction merged as
[PR #776](https://github.com/vitala89/Intentloom/pull/776)
(`f1a6511c`). B22 dispatcher extraction merged as
[PR #777](https://github.com/vitala89/Intentloom/pull/777)
(`491bf600`). S1 export map merged as
[PR #778](https://github.com/vitala89/Intentloom/pull/778)
(`86eaadfe`). R1 application import retargeting merged as
[PR #779](https://github.com/vitala89/Intentloom/pull/779)
(`220e71bf`). R2 validator import retargeting merged as
[PR #780](https://github.com/vitala89/Intentloom/pull/780)
(`04c02902`). R3 test import retargeting merged as
[PR #781](https://github.com/vitala89/Intentloom/pull/781)
(`8dd0372f`). R4 CLI and daemon import retargeting merged as
[PR #782](https://github.com/vitala89/Intentloom/pull/782)
(`11a362cd`). L1 adoption layout merged as
[PR #783](https://github.com/vitala89/Intentloom/pull/783)
(`332072cb`). L2 foundation layout merged as
[PR #784](https://github.com/vitala89/Intentloom/pull/784)
(`1cab08f6`). L3 inception layout merged as
[PR #785](https://github.com/vitala89/Intentloom/pull/785)
(`afaffea0`). L4 harness layout merged as
[PR #786](https://github.com/vitala89/Intentloom/pull/786)
(`4a4a62a9`). L5 extension layout merged as
[PR #787](https://github.com/vitala89/Intentloom/pull/787)
(`e7b6aaa5`). L6 workspace layout merged as
[PR #788](https://github.com/vitala89/Intentloom/pull/788)
(`655486b6`). L7 final layout merged as [PR #789](https://github.com/vitala89/Intentloom/pull/789).
P2 is complete. P3 design merged as PR #790. P3.B0 merged as PR #791.
P3.B1 merged as PR #792. P3.B2 merged as PR #793. P3.B3 merged as
PR #794. P3.S1 merged as PR #795. P3.R1 merged as PR #796. P3.R2 merged as PR #797.
P3.L1 foundation layout merged as PR #798. P3.L2 inception layout
merged as PR #799. P3.L3 harness layout
merged as PR #800. P3.L4 extension layout
merged as PR #801. P3.L5 singleton layout
merged as PR #802. The P3 gate audit merged as
PR #803 on `61860ad0`. P3 is complete. The P4 CLI design
merged as PR #804 on `58dd242f`. C0 merged as PR #805
on `edfb9802`. C1 merged as PR #806 on `28025c20`. C2
merged as PR #807 on `25a958c9`. C3 merged as PR #808 on
`2cf781b3`. C4.1 merged as PR #809 on `3f82f5ae`. C4.2
merged as PR #810 on `c550abd9`. C4.3 merged as PR #811 on
`2fefbe88`. C4.4 merged as PR #812 on
`65a7947d`. C4.5 merged as PR #813 on
`1fdfa2a4`. C4.6 merged as PR #814 on
`c4bde45d`. C4.7 merged as PR #815 on
`42a6f534`. Skill Mutation Plan Integrity design is
proposed. Remaining C4 families, C5,
P5, P6, Undo U4,
Desktop Undo U5, and AFS-6 have not started.
Neutron's R4A topology stays frozen, and protocol R4B stays with it.
Documented security limitations from earlier slices (including symlink
following and caller-supplied task-id traversal) stay open.

The measurements in the remainder of this file are the historical P1A
baseline from `main` at `f0b19c885d2aa95b041a4582e5218d2f3539f525`. They are
not the post-P1K.17 barrel size. Present size and gate evidence are in
[SYSTEM_DESIGN.md §32](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#32-p1-gate--final-stabilization-audit)
and the [stabilization README](README.md).

This is the canonical plan for the packages stabilization program. The
paragraphs below continue the chronological record. They do not
add governance rules. P1B is merged. P1C is merged (PR #559,
`762f979890f90a8064de756cd038195bb49646ef`). P1D is merged (PR #560,
`7713318aa0390cad0ecb2e0313422ba0f66ae6bb`). P1E.1 is merged (PR #561,
`d64eebadf099019c26cb806a3f814de8ace1d7c5`). P1E.2 records a measured zero
baseline for Foundation filesystem-port imports and does not move source.
That baseline is merged as PR #574
(`7596ebd156661d245eb3c7d84375ba828de10bab`). P1E.3 records a measured zero
baseline for inception filesystem-port imports and does not move source.
P1E.4 retargets existing-project Adoption filesystem-port imports and is
merged (PR #575, `55f1ea362a359424e603764d9ec969535747851a`). P1E.5
records a measured zero baseline for extension filesystem-port imports
and does not move source. P1E.6 retargets the Harness filesystem-port
import and is merged (PR #576,
`0d4159b9623e65a5236ce8a9c7c225331765df83`). P1E.7 retargets Feature
Intent filesystem-port imports and is merged (PR #577,
`5db19ba962882ca2bd1bd0b36195564d9d3d13c0`). P1E.8 retargets Bounded
Execution filesystem-port imports and is merged (PR #578,
`3700abeadca7dc3274a4529058a7dc6c560b0cc2`). P1E.9 retargets
Continuous Loop filesystem-port imports and is merged (PR #579,
`6742cd3be1c61d79301b8a13cb3dec13ef044064`). P1E is complete.
P1F.1 moves Feature Intent modules into a directory and is merged
(PR #580, `2451dc01faac9c12ece874c13bf3fe1918e86f9f`). P1F.2 moves
Harness modules into a directory and is merged (PR #581,
`e44f24fe282a186d662ee8b71cfa16cecd37bc05`). P1F.3 moves Extension
Inspection modules into a directory and is merged (PR #582,
`14e86cd85292ba7e0fa4854824cdade14835d2e4`). P1F.4 found the
Engineering Assessment directory already in place and did not open a
PR. P1F.5 moves Bounded Execution read-side modules into a directory
and is merged (PR #583, `e14a5b67bf342e06ae83a55010acf76327e8a0f3`).
P1F.6 moves Continuous Loop read-side modules into a directory and is
merged (PR #584, `6d94862b58046a5126048fc8dea1ffd60e882fb9`). P1F.7
moves Foundation modules outside the two Foundation cycles and is
merged (PR #585, `aff1dd52cd66f437e5a20b5b08a658af83b0e9a2`). P1F.8 is
merged (PR #586, `d647c6ec25b21e758fa83ae04d6a31b75bc94ecb`). P1G.1
is merged (PR #587, `a6234a4d20c208a34be301b468f2d3774640b1a9`).
P1G.2 is merged (PR #588). P1G.3 design is merged (PR #591). The
implementation is merged as PR #596
(`488067af1d39a614e718660944c7f3ae030b1be7`). P1H.1 design is merged
as PR #597 (`eeda24d7bfba504d5ea6c7a781a6a054117a8a15`). Implementation
is merged as PR #598
(`5f7917c1cef0997f6947932aa2f8f4186ac2decc`). P1H.2 design is merged
as PR #599 (`ff7cb79329f403220aa4b369eede4cb8f06e591b`). Implementation
is merged as PR #600
(`efce5db2b40d1f350df43d38b4b97d1ccd5c2736`). P1H.3 design is merged
as PR #601 (`6b387a34c221f967a15ef670d53bea9b76e40828`). P1H.3a catalog
read is merged as PR #602
(`460b81efd1e81f5b24a22e11d3af4680c8f28aad`). P1H.3b proposal store
and evaluation is merged as PR #603
(`f116d199a0783870806e8c8660d90385c106f8e1`). P1H.3c skill mutation
and procedural memory is merged as PR #604
(`911b229af00fcde54d8861af83a56e7e61df0902`). P1H.3 is fully
implemented. P1H.4 design is merged as PR #605
(`6a9d0d26015caa857c19d0d22415904d832ad818`). P1H.4a finding store
and coverage is merged as PR #606
(`ec951f32246ad0c94a145f520dc1862d9592c72e`). P1H.4b SARIF import is
merged as PR #607
(`7a77db52753360f0029cd266d8c95eb78c34995c`). P1H.4 is fully
implemented.
