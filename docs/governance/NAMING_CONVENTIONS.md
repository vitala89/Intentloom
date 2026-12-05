# Intentloom naming conventions

Name a file for the domain concept it owns and the role it plays. Within a
package, organize directories by bounded context, such as Neutron's
`session/` and `graph/`. Put each file with its context instead of grouping
files into directories by type.

Roadmap, phase, slice, ticket, and PR codes such as `w2`, `n3`, `p1k6`,
`r4a`, `h9`, and `#618` belong in PR titles, commits, ADRs, and roadmap
documents. Keep them out of file and directory names, exported names,
`package.json` export subpaths, test filenames, and `describe` and `it` titles.

- TypeScript modules use kebab-case.
- React component files use `PascalCase.tsx` and match the exported component
  name.
- Hooks use `use-<thing>.ts` and export `use<Thing>`.
- Rust modules use snake_case.
- Tests mirror the subject as `<subject>.test.ts`. Where the kind is useful,
  append `.characterization.test.ts`, `.architecture.test.ts`, or
  `.process.test.ts` to the subject.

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

## File and directory checks

Bare file basenames `utils`, `util`, `helpers`, `helper`, `common`, `misc`,
`shared`, `manager`, `managers`, `service`, `services`, `processor`,
`processors`, and `handlers` are forbidden. This check compares the filename
before its first dot, case-insensitively, regardless of extension. Directory
names are outside this rule. `index.ts` is allowed for entry points and
barrels. Role suffixes such as the one in `neutron-session-handlers.ts` are
allowed. Local topology tests can impose stricter rules. For example, the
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

Review other uses of milestone codes, including exported names, export
subpaths, and test titles, during code review.

The [file name checker](../../scripts/check-file-names.mjs) scans Git-tracked
paths under `packages/`, `apps/`, and `tests/` from the index. It runs in
`pnpm verify:staged` and in Governance CI. The
[grandfather list](file-name-exceptions.json) records existing violations by
rule and exact path. Remove its entry in the same change that removes or
renames a violating path, or makes that path compliant. New entries are forbidden. A violating directory
is listed once while it contains tracked files.

## Repository examples

| Good name                                           | What it describes                        |
| --------------------------------------------------- | ---------------------------------------- |
| `neutron-session-handlers.ts`                       | Daemon bindings for Neutron session RPC. |
| `WorkspaceSidebar.tsx`                              | Exports `WorkspaceSidebar`.              |
| `use-neutron-session.ts`                            | Exports `useNeutronSession`.             |
| `daemon_transport.rs`                               | Native daemon transport.                 |
| `tests/fixtures/foundation/workshop-states.v1.json` | Versioned workshop fixture.              |
| `commit-policy.test.ts`                             | Tests the commit policy module.          |

Existing names to avoid include `foundation-w2.ts` (roadmap code),
`packages/protocol/src/engineering-assessment/common.ts` (bare generic name),
and `packages/application/src/foundation/foundation-cli.ts` (CLI suffix in
the application layer).
