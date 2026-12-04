# Duty Watch status history, until 2026-12-04

The "Current watch status" text of `DUTY_WATCH.md` as it stood on 2026-12-04,
moved here unchanged when the section was rewritten as a short summary. This
file is history, not current authority.

Status: **N5 complete**. Mutation-routing **Slice 1 contracts implemented**.
**Mutation Slice 2 implemented** (semantic authorization + approved-transaction
preflight). **Mutation Slice 2.5 implemented** (content-bound review artifact,
declared-path sync contract). **Mutation Slice 3 implemented** (host-only
single approved transaction Apply). **Mutation Slice 3.1 implemented**
(crash-safe durable approval/transaction state). **Mutation Slice 4
implemented** (independent post-Apply verification + sanitized rollback
evidence). **Mutation Slice 5 implemented** (N5 proposal/review integration;
host-only graph-linked Apply composition), **security-corrected by Slice 5.1**
(stale proposal fail-closed + end-to-end proposal capability clamp).
**N6 Slices 1–5 implemented** (read-only Desktop Neutron, including mutation
proposal review). **Desktop mutation host flow D1 complete** (implementation PR #516 and handoff
PR #517 merged; authoritative read-only mutation review payload transport).
**Desktop mutation host flow D2 complete** (implementation PR #519 merged;
read-only Desktop exact mutation review UX over D1). **Desktop mutation host
flow D3 complete** (implementation PR #522 and handoff PR #523 merged; host
approval-intent protocol + security tests). D3 does not grant production
Desktop mutation authority.
**Desktop mutation host flow DL complete** (implementation PR #525 and
handoff PR #526 merged; legacy fake Approved Apply production composition
removed). **Desktop mutation durable host state prerequisite complete**
(implementation PR #528 and handoff PR #532 merged). **DESKTOP MUTATION D4
COMPLETE** (implementation PR #534, merge
`0da5612e45d99454eb765cb370a058187ef47f94`; handoff PR #535, merge
`a7504ca09550d395a7180f863776dd83b10e3c49`; finalize PR #536, merge
`d62b10a67051fc0f5f1ccb4d8a863c69bca0b1c8`). **D5 SLICE 1 IMPLEMENTED AND
MERGED** (implementation PR #537, merge
`866c96ab6fd1a1265dfc46a8840117baaaebd0b6`; handoff PR #539, merge
`6b8c64e06a8d7e546bfa0566592f33790f5a7fb4`). **DESKTOP MUTATION D5 COMPLETE** (Slice 2 PR #540, merge
`bb9255a79229d9a64d611ce644c0f75caaec74bf`; final audited head
`a0c029f62c30008dde416f5f93847fca45279e0d`). **Post-D5 verification
recovery V1 is complete** (PR #541, merge
`988954db7eb1fec49df6279ea53af40c65cefa3a`). It retries Slice 4
verification only. The durable write compare-and-sets the Slice 3.1
record digest, so a stale cross-process retry cannot replace a newer
verified result. Cross-process CAS hardening is complete.
**Undo U1 host rollback preflight is merged** (PR #545, merge
`2c2121ef6b633ff27d22bffc4d134b01e6ebb362`; audited tree
`cd03ff4c9a1763f82a70730c759c4f8990c5f416`). U1 does not execute Undo.
**Undo U2 trusted pre-Apply snapshot persistence is merged** (PR #547,
merge `85ae255952680fbbcc2107e0e616a2ad70452061`; audited tree
`e986d6d8580415cd918da63c38e0751fd9706035`). U2 persists exact pre-Apply
bytes for new mutations in the host-private durable directory before the
first project write. Pre-U2 updated paths stay `undo-source-unavailable`.
Snapshots are plaintext at rest under `undo-snapshots/`; U2 does not
encrypt them.
**Undo U3 host-authorized transaction execution is merged** (PR #548,
merge `053898f20be09f0dcaa603c869acc766c2cb60c4`). U3 is a new Undo
transaction. It does not continue the original Apply, reuse its approval,
or rewrite `applied: true`. A successful Undo is not verification.
`mutationAllowed` remains literal `false`. N4 remains the seven read-only
tools. Further product Undo work is paused for the Desktop architecture
refactor. U4 post-Undo verification, U5 Desktop Undo, optional N3 Slice 5,
P4l17, and any N4 mutation or verification tool remain unauthorized.
**Desktop Architecture R1** (feature-oriented views) is merged (PR #549,
merge `22fec52f84e952269fe104fd409c7742b2087ff2`).
**Desktop Architecture R2** (Neutron semantic decomposition) is merged
(PR #550, merge `0a9e56403617f67ed70d29255d39202f6c6efdc6`).
**Desktop Architecture R3** (shell and workspace composition) is merged
(PR #551, merge `01e0c7d5454c6c88aa50ae8778e0a700709fae9e`).
**Backend Architecture R4A** (application Neutron semantic topology) is
merged (PR #552, merge `05b1a2c9f282b5e083485820d7e5b8afe2045581`).
**Backend Architecture R4B** (protocol Neutron semantic topology) is
merged (PR #553, merge `2298fabb6214160d5456b7a0dda016558209386e`).
**Backend Architecture R4C** (validator and daemon Neutron semantic
topology) is merged (PR #554, merge
`25c3fb0a340eb5a92e2634517dfe1f075506fbba`). The merge is structural
only. **Daemon startup signal shutdown** is merged (PR #555, merge
`96dd39368e98a83d2a356acfe0af0213e2ffd518`). **Architecture preflight governance is merged** (PR #546, merge
`879fb765334f59968ca97bc1a7914ada9dc35eae`). **Backend Architecture
R4D** is merged (PR #556, merge
`f0b19c885d2aa95b041a4582e5218d2f3539f525`). **Packages architecture
P1A** is merged (PR #557, merge
`ded6e0a7031d31f3181e22d0495418552aa60745`). **Packages architecture
P1B** is merged (PR #558, merge
`5dac7f0556498949eb2ab33fae6e89e3cbdcfb68`). **Packages architecture
P1C** is merged (PR #559, merge
`762f979890f90a8064de756cd038195bb49646ef`). **Packages architecture
P1D** is merged (PR #560, merge
`7713318aa0390cad0ecb2e0313422ba0f66ae6bb`). **Packages architecture
P1E.1** is merged (PR #561, merge
`d64eebadf099019c26cb806a3f814de8ace1d7c5`). **Packages architecture
P1E.2** is merged (PR #574, merge
`7596ebd156661d245eb3c7d84375ba828de10bab`). **P1E.3** found no inception
filesystem-port imports through the application root, so no PR was opened.
**P1E.4** is merged (PR #575, merge
`55f1ea362a359424e603764d9ec969535747851a`). **P1E.5** found no extension
filesystem-port imports through the application root, so no PR was opened.
**P1E.6** is merged (PR #576, merge
`0d4159b9623e65a5236ce8a9c7c225331765df83`). **P1E.7** is merged
(PR #577, merge `5db19ba962882ca2bd1bd0b36195564d9d3d13c0`). **P1E.8** is merged (PR #578, merge
`3700abeadca7dc3274a4529058a7dc6c560b0cc2`). **P1E.9** is merged (PR #579, merge
`6742cd3be1c61d79301b8a13cb3dec13ef044064`). P1E is complete. **P1F.1**
is merged (PR #580, merge
`2451dc01faac9c12ece874c13bf3fe1918e86f9f`). **P1F.2** is merged (PR #581, merge
`e44f24fe282a186d662ee8b71cfa16cecd37bc05`). **P1F.3** is merged (PR #582, merge
`14e86cd85292ba7e0fa4854824cdade14835d2e4`). **P1F.4** found the
Engineering Assessment directory already in place, so no PR was opened.
**P1F.5** is merged (PR #583, merge
`e14a5b67bf342e06ae83a55010acf76327e8a0f3`). **P1F.6** is merged
(PR #584, merge `6d94862b58046a5126048fc8dea1ffd60e882fb9`). **P1F.7** is merged (PR #585, merge
`aff1dd52cd66f437e5a20b5b08a658af83b0e9a2`). **P1F.8** moves Inception
modules that sit outside the viewmodel cycle into
`packages/application/src/inception/` and is merged (PR #586, merge
`d647c6ec25b21e758fa83ae04d6a31b75bc94ecb`). **P1G.1** moves
`InceptionSummary` into
`packages/application/src/inception/inception-summary-types.ts` and is
merged (PR #587, merge
`a6234a4d20c208a34be301b468f2d3774640b1a9`). **P1G.2** moves
`FoundationScaffoldFileRow` into
`packages/application/src/foundation/foundation-scaffold-file-row-types.ts`
and is merged as PR #588
(`6bbfb988ee6f4f4b686d60e7ffd3a26ecc2b3103`). **P1G.3** design is merged
(PR #591, `454cd7736abe37fe1f2e39c472f8e6a7e0d3d0e3`). **P1G.3**
implementation is merged (PR #596,
`488067af1d39a614e718660944c7f3ae030b1be7`). **P1H.1** design is merged
(PR #597, `eeda24d7bfba504d5ea6c7a781a6a054117a8a15`). **P1H.1**
implementation is merged (PR #598,
`5f7917c1cef0997f6947932aa2f8f4186ac2decc`). **P1H.2** design is merged
(PR #599, `ff7cb79329f403220aa4b369eede4cb8f06e591b`). **P1H.2**
implementation is merged (PR #600,
`efce5db2b40d1f350df43d38b4b97d1ccd5c2736`). **P1H.3** design is merged (PR #601,
`6b387a34c221f967a15ef670d53bea9b76e40828`). **P1H.3a** catalog read is
merged (PR #602, `460b81efd1e81f5b24a22e11d3af4680c8f28aad`). **P1H.3b**
proposal store and evaluation is merged (PR #603,
`f116d199a0783870806e8c8660d90385c106f8e1`). **P1H.3c** skill mutation
and procedural memory is merged (PR #604,
`911b229af00fcde54d8861af83a56e7e61df0902`). P1H.3 is fully
implemented. **P1H.4** design is merged (PR #605,
`6a9d0d26015caa857c19d0d22415904d832ad818`). **P1H.4a** finding store
and coverage is merged (PR #606,
`ec951f32246ad0c94a145f520dc1862d9592c72e`). **P1H.4b** SARIF import is merged (PR #607,
`7a77db52753360f0029cd266d8c95eb78c34995c`). P1H.4 is fully
implemented. **P1H.5** design is merged (PR #608,
`1d0611070b02c5e9f0f0e2816a0f560fbf18c18e`). **P1H.5a** policy,
baseline, and comparison is merged (PR #609,
`7589c6ccff5d79d1f8c6e5de34d2f521ea3caa6e`). **P1H.5b** sandbox policy
and evaluation is merged (PR #610,
`2c0749dce9a31976195277971d6fb35fe663cd31`). P1H.5 is fully
implemented. **P1H.6** Continuous Security Audit design is merged
(PR #611, `52b34c8b202cb07ab30c4f3e991dbce3815510a4`). P1H.6
implementation is merged as PR #612
(https://github.com/vitala89/Intentloom/pull/612,
`b80614d5d65fbdbd9cbc4831a6593ead6b155280`). P1H.6 is fully
implemented. **P1H.7** Interactive Workspace read model design is
merged (PR #613, `017cb370cf4329a96d723cd83721acbb175f1827`).
P1H.7 implementation is merged as PR #614
(https://github.com/vitala89/Intentloom/pull/614,
`e07fddccbc771e415bc1d9056051edb9e00b4d58`). P1H is complete.
**P1I.1** generated-file transaction design is merged as PR #615
(`8bc9e07c74beb701adaae9e30dacb6aec252b58f`). Implementation is merged
as PR #616 (https://github.com/vitala89/Intentloom/pull/616,
`b9201e9d480b34e453d08e1803f94e734d1e3f1f`). P1I.1 is complete.
**P1I.2** project lifecycle design is merged as PR #617
(`e3585e8eb5f4b58bb42482e249430654375dee5b`). Implementation is merged
as PR #618 (https://github.com/vitala89/Intentloom/pull/618,
`1d8d55cbfd89792272d4d4c00512aa09465ed23d`). P1I.2 is complete.
**P1I.3** Existing Project Adoption design is merged as PR #620
(`e93f6b9efdba11d1dd1cd98ed7072a801595320b`). Implementation A, the
adoption extraction, is merged as PR #621
(https://github.com/vitala89/Intentloom/pull/621,
`527ab7f14fc199bc77d21c7e823b4cc2d5c3d926`). Implementation B, the
Approved Apply type-import retarget, is merged as PR #622
(https://github.com/vitala89/Intentloom/pull/622,
`d6b7d4955f2e58780c1ea2afe134f3217ad3fe86`). P1I.3 is complete.
Measured import-only cycles are the Neutron mutation trio only.
Measured re-export cycles are sizes 4, 27, and 3. P1J design PR #623
(https://github.com/vitala89/Intentloom/pull/623) is merged at
`8a44e342f4001bbdc7d7196f66200269af0689b7`. The design document keeps
its design-stage proposal wording. The approved implementation decision
is Option C. `index.ts` measures 1,804 effective lines and 1,953
physical lines. The leaf is 92 effective lines and 100 physical lines.
The implementation is merged as PR #626
(https://github.com/vitala89/Intentloom/pull/626,
`5efc30a0ae21525312425e69ef82ccd30e138c8a`). No runtime behavior changed.
P1 is not complete. The remaining-barrel completion design is merged as
PR #627 (https://github.com/vitala89/Intentloom/pull/627,
`1abb80e1e5c7fdcb3a16c14b2897a6a6549446c9`). **P1K.1 profile store is
merged** (PR #628, `e808234d2f51d3664871f9ab294e6e7ec6c05fc8`). **P1K.2
role delegation is merged** (PR #629,
`b4d0ed69690408764988ca57cf4845f373410c4c`). **P1K.3 task and session
summary extraction is merged** (PR #630,
`952555df6daa2affaf17e61151e8a0fe21c3cc60`). **P1K.4 task checkpoint store
is merged** (PR #634, `65bba16250c3c98b851254c007c2b238394a6b7f`). **P1K.5
semantic ranking is merged** (PR #635,
`eacf825947545d0ebadc60b1f8fb09e5ba82413e`). **P1K.6 bounded project context
is merged** (PR #636, `dbea5baf79af002a203e62ba9609c8a67c87662c`).
**P1K.7 Design First is merged** (PR #637,
`4a4c5046e238119d60bf905f3db5c79b146c6a99`). **P1K.7 security adapter
execution is merged** (PR #638,
`4a949b0fdecf57e785ed437ace6576918a38eee6`). **P1K.8 workspace conversation extraction is merged** (PR #639,
`d8c5f2c5c4c06e86bf6f04d4014bcf6e68f066db`). **P1K.9 Design First is merged**
(PR #640, `84fd593bb81f2f3eff98fa6ddef0b3ae579027d1`). **P1K.9 implementation
is merged** (PR #643, `800716340e22a92240ab5d769f5e347f0363c1e4`). Section
24.10 was not recorded on that pull request. **P1K.10 Design First is merged**
(PR #644, `26dfe51e56f8b37972dd167e71c6fa55e4920f85`). The Project Owner
accepted section 25.17 rows 1–10 at 2026-11-28 13:20 Europe/Berlin, after the
merge. GitHub reviews on PR #644 were empty; the acceptance is not backdated.
**P1K.10 project root and timeline extraction is merged** (PR #646,
`fecace86f4baf4a532d4cdd358f2cfc1e4c74cf3`, 2026-11-28 15:13 Europe/Berlin).
Main `6fe72e99f53be471d1941032c74ea37c8f8c2a41` passed Documentation, CodeQL,
and Compatibility before that extraction. The merge commit itself passed
Documentation
[46153555727](https://github.com/vitala89/Intentloom/actions/runs/46153555727),
CodeQL
[46153555747](https://github.com/vitala89/Intentloom/actions/runs/46153555747),
and Compatibility
[46153555724](https://github.com/vitala89/Intentloom/actions/runs/46153555724).
Documentation run 46143717431 on `26dfe51` was not rerun and remains a
failure. At 2026-11-28 15:14 Europe/Berlin the Project Owner authorized the
implementation under section 25.17 and accepted the `6fe72e9` verification
in place of a Documentation rerun on `26dfe51`. That statement is one minute
after the merge timestamp. It is not backdated. Neutron changes stay
unauthorized. At that point P1K.11 had not started. P1K.12 through
P1K.17, Undo U4, and Desktop Undo U5 have not started.
**P1K.10 post-merge documentation reconciliation is merged** (PR #647,
`78ca237e360fcef5ac045d3ce0cf691159835890`). Main `78ca237` passed CodeQL
[46191287700](https://github.com/vitala89/Intentloom/actions/runs/46191287700),
Compatibility
[46191287705](https://github.com/vitala89/Intentloom/actions/runs/46191287705),
and Documentation
[46191287660](https://github.com/vitala89/Intentloom/actions/runs/46191287660).
**P1K.10 test-quality closure is merged** (PR #648,
`39ee6e847c3c0053710f9726519b1769b458bd80`, 2026-11-28 23:55 Europe/Berlin).
The merge contains tests and handoff documents only. CodeQL
[46199057050](https://github.com/vitala89/Intentloom/actions/runs/46199057050)
succeeded. Compatibility
[46199057077](https://github.com/vitala89/Intentloom/actions/runs/46199057077)
succeeded, including `windows-latest` with Node 22 and Node 24. Documentation
did not run for this SHA. `.github/workflows/docs.yml` triggers on `docs/**`,
`README.md`, and `.github/workflows/docs.yml`, and PR #648 changed none of
those paths. Documentation for `39ee6e8` is **NOT APPLICABLE**. The latest
successful Documentation run on `main` remains
[46191287660](https://github.com/vitala89/Intentloom/actions/runs/46191287660)
on `78ca237e360fcef5ac045d3ce0cf691159835890`. **P1K.11 Feature Planning
Extraction** is merged (PR #650, `23f5176f31586518cb4d0825bdb7b3dbae682729`).
Main verification: Documentation
[46288457468](https://github.com/vitala89/Intentloom/actions/runs/46288457468),
CodeQL
[46288457443](https://github.com/vitala89/Intentloom/actions/runs/46288457443),
Compatibility
[46288457515](https://github.com/vitala89/Intentloom/actions/runs/46288457515).
**P1K.12 Pack Update Planning** design merged as PR #651
(`a787faf0524414b63a4e65ad0335bb07bd65aa3d`, 2026-12-02 23:20:06
Europe/Berlin). The Project Owner accepted all eleven section 27.17
decisions after that merge, in the supervising conversation. There is no
GitHub review identifier and no exact acceptance timestamp in this
repository. The Compatibility workflow changes in that pull request are an
accepted scope deviation. Main verification succeeded: Documentation
46983897938, CodeQL 46983897891, and Compatibility 46983897990, which
completed at 2026-12-02 23:37:38 Europe/Berlin. All six operating-system and
Node.js combinations passed, including their test steps. Conditional
implementation authorization became effective then. The extraction is in
review and is not merged. Stage A is
`a677ac769776a379cd003ef5e08a2cc51c194ba8`. The production move is
`da8e74927a53ce1f4bf388d3e34ee4030aa10c78`. Design PR #649 merged at
2026-11-29 13:31:23 Europe/Berlin
(`c72168aacb806acca05270d4720d45d7586a1b4e`). The Project Owner accepted
all eleven section 26.17 rows at 13:31:01 Europe/Berlin, before that
merge. Main verification of `c72168a` succeeded. Implementation was
authorized separately at 2026-11-29 13:46 Europe/Berlin. The dated
implementation record is below. The newest watch entry is the P1K.12
implementation handoff.
