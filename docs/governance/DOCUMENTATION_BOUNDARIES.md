# Documentation Boundaries

Operational records and documentation are read by every agent at the start of
every task. When they grow without limit, agents read history instead of the
current state, and the records stop being useful. This document sets hard
limits. `tests/documentation-boundaries.test.ts` (root records) and
`tests/documentation-structure-boundaries.test.ts` (the `docs/` tree) enforce
them, so a pull request that breaks a limit fails `pnpm verify` and CI.

## Principles

- A state file describes the present. History goes to an archive or stays in
  Git, pull requests, and design documents.
- Rewrite a status section; never append history to it.
- Move content unchanged when archiving. Do not summarize history in place of
  the original.
- Put long evidence (CI run lists, measurements, review tables) in the pull
  request description or the design document, and link it.
- Archives are history, not current authority. Do not edit archived text
  except to repair a link.
- New work gets a new file. Do not append a new task, slice, or phase to an
  existing document because it is related.

## `DUTY_WATCH.md`

| Part                   | Limit                                       |
| ---------------------- | ------------------------------------------- |
| "Current watch status" | at most 40 non-blank lines                  |
| Entries in the file    | at most 10, newest first                    |
| One entry              | at most 40 lines                            |
| Where entries live     | only under "Watch entries", never elsewhere |

Rotation: when a new entry would make 11, move the oldest entry unchanged to
`docs/journal/duty-watch/YYYY-MM.md` for the month in its heading. Keep newest
entries first in that file. Do it in the same commit that adds the new entry,
and add the month to `docs/journal/duty-watch/README.md` when the file is new.

Entries follow the [entry template](../templates/DUTY_WATCH_ENTRY.md).

## `PROJECT_STATE.md`

| Part       | Limit             |
| ---------- | ----------------- |
| Whole file | at most 250 lines |

The file is a snapshot of the present: releases, what is implemented, active
focus, invariants, and open blockers. Rewrite the affected line when state
changes. Do not add CI run lists, merge timestamps, or session detail; link the
pull request or design document instead. When a rewrite drops text that still
matters as history, move it unchanged to `docs/journal/project-state/`.

## `CHANGELOG.md`

| Part                   | Limit             |
| ---------------------- | ----------------- |
| `[Unreleased]` section | at most 150 lines |

List only changes that users of the CLI, daemon, Desktop, packages, or catalog
can see, under Added, Changed, and Fixed. One or two lines per change, without
merge commits, branch names, or CI runs. Internal refactors with no public
change, design documents, governance, and test-only changes do not go here;
their record is the pull request and `DUTY_WATCH.md`. A release moves the
section under its version heading, which resets the count.

## Design documents

| Part                              | Limit                                 |
| --------------------------------- | ------------------------------------- |
| One Design First task             | its own folder `docs/designs/<slug>/` |
| `docs/designs/*/SYSTEM_DESIGN.md` | at most 1,500 lines                   |

Never add another task's Design First gate to an existing design. A program
design may link its slice designs; it does not contain them. When a design
needs more than 1,500 lines, split it by concern inside its folder.

Approved exceptions. They may not grow; the next pull request that edits one
of them must bring it under the limit or record why it cannot.

| File                                                             | Measured on 2026-12-05 | Reason                                           | Responsible area |
| ---------------------------------------------------------------- | ---------------------: | ------------------------------------------------ | ---------------- |
| `docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md` |            1,919 lines | Program design for P1K, written before this rule | Packages program |
| `docs/designs/p1i3-existing-project-adoption/SYSTEM_DESIGN.md`   |            1,505 lines | Merged design, written before this rule          | Packages program |

## Roadmap and plans

- Every file in `docs/roadmap/` has a line
  `Status: planned | active | complete | superseded | reference.` with one
  sentence, within its first five lines. Update it in the same pull request
  that changes the state.
- When a plan is complete and holds no rule that still applies, move it
  unchanged to `docs/archive/roadmap/` and list it in that folder's README.
- `ROADMAP.md` headings name their state (completed, implemented, active,
  planned, later). `ROADMAP.md` stays at or under 650 lines.
- The packages stabilization plan keeps one "Status" section of at most 40
  non-blank lines and stays at or under 1,500 lines.

## Indexes

`docs/README.md` is an index: links and one-line descriptions, at most 200
lines. Status narrative belongs in `PROJECT_STATE.md`.

## Changing a limit

A limit changes only by a Project Owner decision, recorded in this document and
in the test in the same pull request. Do not raise a limit to make a pull
request pass.
