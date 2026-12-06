# Intentloom naming conventions

Name a file for the domain concept it owns and the role it plays. Within a
package, organize directories by bounded context, such as Neutron's
`session/` and `graph/`. Put each file with its context instead of grouping
files into directories by type. [Source layout](#source-layout) is the
package shape.

Roadmap, phase, slice, ticket, and PR codes such as `w2`, `n3`, `p1k6`,
`r4a`, `h9`, and `#618` belong in PR titles, commits, ADRs, and roadmap
documents. Keep them out of file and directory names, exported names,
`package.json` export subpaths, test filenames, and `describe` and `it` titles.

- TypeScript modules use kebab-case.
- React component files use `PascalCase.tsx` and match the exported component
  name.
- Hooks use `use-<thing>.ts` and export `use<Thing>`.
- Rust modules use snake_case.
- Tests mirror the subject as `<subject>.test.ts`. A test kind is a dotted
  suffix: `.characterization.test.ts`, `.architecture.test.ts`,
  `.structure.test.ts`, `.topology.test.ts`, or `.process.test.ts`. When one
  of those words is a filename segment, the name ends with that dotted
  suffix. `repository-structure.architecture.test.ts` is valid: `structure`
  names the subject and `.architecture.test.ts` is the kind.

## Role suffixes

The following suffixes describe roles used consistently in the repository.
Update this document before introducing a new role suffix.

| Suffix        | Responsibility                                       |
| ------------- | ---------------------------------------------------- |
| `-contracts`  | Defines types and invariants at a module boundary.   |
| `-parse`      | Converts input into a validated domain shape.        |
| `-store`      | Reads and writes state owned by a domain concept.    |
| `-viewmodel`  | Projects domain data into a shape a view can render. |
| `-renderers`  | Turns structured data into output for a surface.     |
| `-controller` | Coordinates a feature's actions and UI state.        |
| `-copy`       | Defines user-facing wording for a feature.           |
| `-handlers`   | Binds transport requests to application operations.  |
| `-rpc`        | Defines or implements remote procedure calls.        |
| `-command`    | Defines or runs a command at an execution boundary.  |

## Source layout

This section defines the shape of a package. The Neutron trees in
[Architecture](../architecture/ARCHITECTURE.md#application-neutron-layout)
are the reference example. They already follow this shape. This section does
not move existing files. The checker grandfathers current violations, and
that list may only shrink.

### Package shape

A workspace package or app looks like this:

```text
<package>/
  README.md                         optional, beside package.json
  src/
    index.ts                        public API, and the only barrel
    <context>/
      <context-prefix>-contracts.ts contracts shared inside that context
      <subcontext>/
```

`packages/<name>/src` and `apps/<name>/src` are package source roots.
`apps/desktop/src-tauri/src` is the Rust crate and is outside this shape.
The package README, when present, sits beside `package.json`. Tests live
under the repository `tests/` tree. They are not placed next to package
source. The target directories below are guidance for a later move.

Place each bounded context in `src/<context>/`. A context may contain
`src/<context>/<subcontext>/`. Directories below `src/` go at most three
levels deep. That is the Neutron mutation-stage depth
(`neutron/mutation/review/`).

`src/index.ts` exports the package public API. A context directory has no
`index.ts`. Callers import the module file. This is the Neutron rule: those
trees have no `index.ts`, and package subpaths point at the module files.
A context barrel would be a second public surface. Six existing barrels stay
where they are: `engineering-assessment/index.ts` and
`engineering-quality/index.ts` under `packages/application/src`,
`packages/protocol/src`, and `packages/validator/src`. The file name checker
does not flag `index.ts`. A new context barrel is outside this layout.

A package `src/` root holds at most eight tracked files besides `index.ts`.
Those files are package entrypoints and package-wide modules. Every other
module lives in a context directory.

### Directory names

Directory names are kebab-case domain nouns from
[Domain modeling](DOMAIN_MODELING.md). Use the singular for one concept
(`session/`, `graph/`). Use the plural only for a collection of peers
(`packs/`).

These directory names are forbidden: `utils`, `util`, `helpers`, `helper`,
`common`, `misc`, `lib`, `managers`, `services`, `types`, `components`, and
`views`. `shared` is forbidden as well, except `apps/desktop/src/shared`.
That path is the Desktop top-level shared layer, and only when the
[Desktop layout](REACT_BEST_PRACTICES.md) defines it. The layout does not
define that directory today. The checker allows the path so the design can
add the layer without a new exception category. It is not a context barrel
and not a dumping ground.

### Context prefixes

A new kebab-case module repeats its context path in the filename:
`neutron/mutation/review/neutron-mutation-review-diff.ts`, and
`session/session-store.ts`. The prefix is the directories below `src/`,
joined by hyphens. The basename stays unique across the package, and it
matches the stable subpath style Neutron already uses. A filename that drops
those directories is harder to identify in search, in imports, and in
package subpath exports. This applies to new files. Existing modules keep
their names. The checker does not compare prefixes. React component files
stay `PascalCase.tsx` and match the exported component. They do not take a
kebab-case context prefix.

Contracts that several files in one context share live in that context
directory. The file name is the same context-path prefix plus `-contracts`:
`session/session-contracts.ts`, and
`neutron/mutation/review/neutron-mutation-review-contracts.ts`.

### Test target layout

The kind suffix above is enforced. The directories in this table are not.
Moving tests is a later pull request.

| Kind         | Target path                     | What belongs there                                    |
| ------------ | ------------------------------- | ----------------------------------------------------- |
| Unit         | `tests/unit/<package>/`         | One package, with no spawned process.                 |
| Integration  | `tests/integration/<package>/`  | In-process boundaries across modules of that package. |
| Process      | `tests/process/<package>/`      | A spawned CLI, daemon, or packed process.             |
| Architecture | `tests/architecture/<package>/` | Dependency direction, topology, and source layout.    |

Characterization stays a suffix on the subject (`.characterization.test.ts`)
in the directory that matches how the test runs. Fixtures stay in
`tests/fixtures/`. `tests/helpers/` is an existing forbidden directory. New
support modules do not use that name.

## File and directory checks

Bare file basenames `utils`, `util`, `helpers`, `helper`, `common`, `misc`,
`shared`, `manager`, `managers`, `service`, `services`, `processor`,
`processors`, and `handlers` are forbidden. This check compares the filename
before its first dot, case-insensitively, regardless of extension. Directory
names follow Source layout, not this basename list. `src/index.ts` is the
package public API described above. Role suffixes such as the one in
`neutron-session-handlers.ts` are allowed. Local topology tests can impose
stricter rules. For example, the
[daemon Neutron topology test](../../tests/daemon-neutron-topology.test.ts)
also forbids `index.ts` in that subtree.

File stems ending in `-cli` or `-fixtures` are forbidden under
`packages/application/src/`, `packages/protocol/`, `packages/core/`, and
`packages/validator/`. Keep CLI adapters at the CLI boundary and fixtures
under `tests/`.

The checker splits each path component at hyphens, underscores, and periods.
It rejects a whole segment that matches any of the following
case-insensitive patterns:

- A roadmap stream prefix from `c d e h l m n q r s u w`, one or more digits,
  and an optional letter.
- `p` followed by one or more digits, optionally followed by a letter, zero
  or more digits, and an optional letter.
- `phase`, `slice`, `ticket`, or `pr` followed by one or more digits and an
  optional letter.
- `#` followed by one or more digits.

The technical segments `e2e`, `l10n`, `s3`, `d3`, `w3c`, `h264`, `h265`,
`p256`, `p384`, and `p521` are allowed as whole segments, case-insensitively.
For example, `e2e/` and `w3c-trace.ts` pass, while `foo-w3.ts` fails.
Version segments such as `v1` and `v2.10.3` are also allowed.

A test file (`.test.ts` or `.test.tsx`) whose name contains
`characterization`, `architecture`, `structure`, `topology`, or `process` as
a whole segment must end with the dotted kind suffix. `processor.test.ts`
does not contain the segment `process`.

Review other uses of milestone codes, including exported names, export
subpaths, and test titles, during code review.

The [file name checker](../../scripts/check-file-names.mjs) scans Git-tracked
paths under `packages/`, `apps/`, and `tests/` from the index. It runs in
`pnpm verify:staged` and in Governance CI. The
[grandfather list](file-name-exceptions.json) records existing violations by
rule and exact path. Remove an entry in the same change that removes or
renames that path, or makes that path compliant. New entries are forbidden.

A violating directory is listed once while it contains tracked files. That
recording applies to `milestone-code`, `forbidden-directory`, and
`source-depth`. `dumping-ground`, `layer-suffix`, and `test-kind-suffix`
list the file. `loose-file` lists every loose file in a package `src/` that
is already over the limit of eight, so another loose file in that root is a
new entry and fails. When the root drops to eight or fewer, those entries
are removed in the same change.

## Repository examples

| Good name                                           | What it describes                          |
| --------------------------------------------------- | ------------------------------------------ |
| `neutron-session-handlers.ts`                       | Daemon bindings for Neutron session RPC.   |
| `session/session-contracts.ts`                      | Contracts shared inside `session/`.        |
| `repository-structure.architecture.test.ts`         | Architecture test of repository structure. |
| `WorkspaceSidebar.tsx`                              | Exports `WorkspaceSidebar`.                |
| `use-neutron-session.ts`                            | Exports `useNeutronSession`.               |
| `daemon_transport.rs`                               | Native daemon transport.                   |
| `tests/fixtures/foundation/workshop-states.v1.json` | Versioned workshop fixture.                |
| `commit-policy.test.ts`                             | Tests the commit policy module.            |

Existing names to avoid include `foundation-w2.ts` (roadmap code),
`packages/protocol/src/engineering-assessment/common.ts` (bare generic name),
`packages/application/src/foundation/foundation-cli.ts` (CLI suffix in
the application layer), `apps/desktop/src/views/` (forbidden directory
name), and `tests/security-audit-structure-p1h6.test.ts` (the kind word is
not the dotted suffix).
