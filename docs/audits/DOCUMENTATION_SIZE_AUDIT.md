# Documentation Size Audit

Date: 2026-12-05. Baseline: `main` `5dc2bd6`, with the Duty Watch,
`PROJECT_STATE.md`, and `CHANGELOG.md` cleanup pull requests (#665, #666,
#667) applied. Scope: the root Markdown files and `docs/`. This audit records
findings and recommendations only. It moves, deletes, or rewrites nothing.
Each recommendation needs Project Owner approval and its own pull request.

## Summary

The root operational records are back within limits after #665 to #667:
`DUTY_WATCH.md` went from 16,667 to about 300 lines, `PROJECT_STATE.md` from
1,551 to 163, and the `CHANGELOG.md` Unreleased section from 444 to 94. Limits
and a test now cover those three files.

On `main` `5dc2bd6`, `docs/` holds 269 Markdown files and 72,190 lines. The
counts below are for that baseline and leave out the new archives under
`docs/journal/duty-watch/` and `docs/journal/project-state/` (9 files, 18,121
lines of verbatim history). Most files are
reasonable. The size problem sits in a few places that grow the same way the
Duty Watch did: new work is appended to an existing file instead of getting
its own file, and status text is extended instead of rewritten.

| Area                 | Files |  Lines | Finding                                              |
| -------------------- | ----: | -----: | ---------------------------------------------------- |
| `docs/designs/`      |    14 | 21,076 | One P1K design file holds every slice gate           |
| `docs/roadmap/`      |    38 | 20,227 | Completed briefs mixed with plans; no status headers |
| `docs/concepts/`     |    19 |  8,099 | Large but stable concept documents                   |
| `docs/architecture/` |     2 |  4,296 | Stabilization plan grows per slice                   |
| `docs/governance/`   |    17 |  4,186 | Reasonable                                           |
| `docs/releases/`     |    33 |  2,765 | Reasonable                                           |
| `docs/decisions/`    |    55 |  2,620 | Reasonable; ADRs are short                           |
| Other folders        |    91 |  8,921 | Reasonable                                           |

No Cyrillic text was found in tracked files.

## Findings

### F1. P1K design file grows with every slice

`docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md` has 6,285
lines. Sections 1 to 21 (about 1,900 lines) are the program design. Sections
22 and 24 to 28 are separate Design First gates for P1K.7 and P1K.9 to
P1K.13, appended one after another: 291, 484, 571, 900, 865, and 1,291 lines.
Each new slice adds about 1,000 lines to the same file. P1K.14 to P1K.17 would
take it past 10,000 lines.

### F2. Stabilization plan repeats status and slice records

`docs/architecture/PACKAGES_STABILIZATION_PLAN.md` has 3,796 lines. Its opening
status text before section 1 is 302 lines of merge and CI records. Section 11
"Ordered slices" is 2,137 lines and repeats per-slice detail that the design
gates already hold.

### F3. Roadmap folder mixes finished briefs with live plans

34 of 38 files in `docs/roadmap/` have no `Status:` line near the top, so a
reader cannot tell finished work from planned work without reading the file.
Several large files are implementation briefs for work that is merged, for
example the Neutron N3, N5, N6 read-only, mutation routing, mutation Slice 3
security review, and N6 mutation host briefs (about 6,200 lines together),
plus the Desktop v0.6 and post-W12 plans. Some status lines are stale: the
Desktop v0.6 plan says "active implementation baseline" and the v1.0
compatibility plan says "active release-gate plan", although both are
complete according to `PROJECT_STATE.md`.

### F4. Root `ROADMAP.md` headings are stale

`ROADMAP.md` (575 lines) still labels the read-only evidence hardening gate as
"Active next milestone", the agentic harness as "Planned", and managed
extensions as "In progress". `PROJECT_STATE.md` records all three as complete
or implemented.

### F5. No limits outside the three root records

`DOCUMENTATION_BOUNDARIES.md` covers `DUTY_WATCH.md`, `PROJECT_STATE.md`, and
`CHANGELOG.md` only. Nothing stops F1 to F3 from growing.

## Recommendations

Listed in suggested order. Each is a separate pull request.

1. **One design file per slice (F1).** Move sections 22 and 24 to 28 unchanged
   into `docs/designs/p1k7-.../`, `p1k9-.../` through `p1k13-.../`, each with
   its own `SYSTEM_DESIGN.md`, and leave a short index with links in the
   parent file. Update references that say "section 28 of the P1K design".
   New slices start in their own folder.
2. **Short status in the stabilization plan (F2).** Replace the 302-line
   opening with a status table of at most 30 lines: one row per slice with
   state and pull request. Move the old text and the per-slice records of
   section 11 unchanged to `docs/archive/` and link the slice designs instead.
3. **Status headers and an archive for finished roadmap briefs (F3).** Give
   every file in `docs/roadmap/` a first-paragraph `Status:` line with one of
   `planned`, `active`, `complete`, or `superseded`. Move complete
   implementation briefs unchanged to `docs/archive/roadmap/` with an index.
   Fix the stale status lines.
4. **Refresh `ROADMAP.md` headings (F4).** Relabel finished milestones as
   complete and keep only planned and active work in the forward-looking
   sections.
5. **Extend the boundaries (F5).** After 1 to 3, add to
   `DOCUMENTATION_BOUNDARIES.md` and the boundary test: a size limit for new
   design files with the existing large files listed as dated exceptions, a
   required `Status:` line in `docs/roadmap/`, and a rule that a status block
   is rewritten, not extended.

## Method

Line counts are `wc -l` on tracked files. Section sizes were measured from
`##` headings. Roadmap status lines were checked in the first 15 lines of
each file. The Cyrillic check scanned every tracked text file for characters
in the range U+0400 to U+04FF.
