# P1K.7 Security Adapter Execution — System Design

This Design First gate was section 22 of the
[P1K program design](../p1k-remaining-application-barrel/SYSTEM_DESIGN.md).
It moved here unchanged on 2026-12-05. Section numbers are kept, so
references such as "section 22.1" still point into this file. Sections 1
to 21 and the diagram index stay in the program design.

## 22. P1K.7 security adapter execution — Design First gate

Status: **proposed** (this documentation pull request). Parent design PR #627
remains the architectural roadmap. This section records verified current
behavior and implementation boundaries for slice P1K.7 only. It does not
approve implementation.

### 22.1 Problem and scope

P1K.7 extracts `correlateSecurityFindings` and `runLocalSecurityAdapters`
from `index.ts` into six modules under `packages/application/src/security/`
without changing scanning rules, persistence bytes, public signatures, or CLI
output. ADR-0028 and the existing security finding store contract stay in
force.

### 22.2 Public interfaces and compatibility

| Symbol                                   | Visibility                              | Compatibility                                                                                    |
| ---------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `correlateSecurityFindings(findings)`    | exported from `@intentloom/application` | same signature; pure function; no `FileSystem`                                                   |
| `runLocalSecurityAdapters(options, fs?)` | exported from `@intentloom/application` | same `options.root`, optional `categories`, optional `FileSystem` defaulting to `nodeFileSystem` |
| Scanner modules                          | package-internal                        | not exported from barrel or export map                                                           |
| Protocol types                           | `@intentloom/protocol`                  | unchanged in this slice                                                                          |

CLI `intentloom security scan` continues to call `runLocalSecurityAdapters`
through the package root with optional single `--category` (wraps as a
one-element `categories` array). JSON and text output shapes stay as today.

### 22.3 Proposed dependency direction

```mermaid
flowchart TB
  cli["CLI security-operations-command.ts"]
  barrel["index.ts re-exports"]
  runner["security/security-adapter-run.ts"]
  correlate["security/security-adapter-correlation.ts"]
  dep["security/security-adapter-dependency.ts"]
  secret["security/security-adapter-secret.ts"]
  cfg["security/security-adapter-config.ts"]
  mcp["security/security-adapter-mcp.ts"]
  store["security/security-finding-store.ts"]
  pathmod["project-path.ts inside secretLikePath"]
  fsport["host-file-system.ts"]
  protocol["@intentloom/protocol validators"]

  cli -->|"runLocalSecurityAdapters"| barrel
  barrel --> runner
  runner --> dep
  runner --> secret
  runner --> cfg
  runner --> mcp
  runner --> correlate
  runner -->|"securityFindingPath"| store
  dep --> fsport
  dep --> pathmod
  dep --> protocol
  secret --> fsport
  secret --> pathmod
  secret --> protocol
  cfg --> fsport
  cfg --> protocol
  mcp --> fsport
  mcp --> pathmod
  mcp --> protocol
  runner --> fsport
  runner --> protocol
  correlate --> protocol
```

Source: `security-adapter-dependencies.mmd`. Section 7 `../p1k-remaining-application-barrel/future-module-layout.mmd`
already shows the same leaf names; that diagram is still correct and is not
duplicated here.

Rules:

- Clients depend on the package barrel only; no new subpath exports.
- Extracted leaves import `host-file-system.ts`, `project-path.ts`, protocol
  validators, and sibling scanner modules only through the runner.
- No leaf imports `index.ts` or `src/neutron/**`.
- `security-finding-store.ts` does not import adapter modules.

### 22.4 DDD ownership

Bounded context: **Security findings** (section 5). Local adapter execution
produces normalized `SecurityFinding` records and adapter metadata; it is not
Approved Apply, not sandbox evaluation, not continuous audit orchestration.
Correlation is a domain helper for duplicate suppression within one category
batch.

### 22.5 Data flow

```mermaid
sequenceDiagram
  participant Caller
  participant Runner as runLocalSecurityAdapters
  participant Dep as dependency scanner
  participant Secret as secret scanner
  participant Config as config scanner
  participant Mcp as mcp scanner
  participant Corr as correlateSecurityFindings
  participant FS as FileSystem
  participant Disk as .aif/security/findings

  Caller->>Runner: root, categories, fs
  Runner->>Runner: category order, shared timestamp, counter starts at 1
  loop each category in order
    alt dependency
      Dep->>FS: exists package.json
      opt file exists
        Dep->>FS: read package.json
        Note over Dep: one try covers read, JSON.parse, and validateSecurityFinding
      end
    else secret
      Secret->>FS: list root
      Note over Secret: no file read, and validateSecurityFinding is outside any try
    else config
      Config->>FS: list root
      Note over Config: no file read, and validateSecurityFinding is outside any try
    else mcp
      Mcp->>FS: list root
      loop each .aif/mcp JSON file
        Mcp->>FS: read that file
        Note over Mcp: per-file try covers read, JSON.parse, and validateSecurityFinding
      end
    else source, extension, hook, or agentic
      Note over Runner: no filesystem call and no findings
    end
    Runner->>Corr: this category raw findings
    Corr-->>Runner: sorted by id
    loop each correlated finding
      Runner->>FS: exists parent directory
      opt parent is missing
        Runner->>FS: mkdir parent
      end
      Runner->>FS: write finding JSON
      FS->>Disk: .aif/security/findings/id.json
    end
    Runner->>Runner: validate adapter metadata and result
  end
  Runner-->>Caller: SecurityAdapterResult array
```

Source: `security-adapter-run-sequence.mmd`.

### 22.6 Failure propagation and error boundaries

| Boundary                                                             | Behavior today                                                                                                                                                                                                                             | P1K.7 change |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| Dependency `package.json` missing                                    | `fs.exists` is false; no dependency findings; category still returns one adapter result                                                                                                                                                    | none         |
| Dependency `fs.exists` failure                                       | propagates before the try; this category is not persisted; earlier categories stay on disk                                                                                                                                                 | none         |
| Dependency `fs.read`, `JSON.parse`, or `validateSecurityFinding`     | one try around the whole manifest; catch keeps findings already pushed and counter increments already evaluated; remaining names in that manifest are skipped; no throw; correlation and persistence still run; later categories still run | none         |
| Secret or config `fs.list` failure                                   | propagates; this category is not correlated or persisted; earlier categories stay on disk                                                                                                                                                  | none         |
| Secret or config `validateSecurityFinding`                           | outside any try; propagates; findings already pushed for this category are not written; counter is not rewound; later categories do not run                                                                                                | none         |
| MCP `fs.list` failure                                                | propagates, same as secret and config listing                                                                                                                                                                                              | none         |
| MCP per-file `fs.read`, `JSON.parse`, or `validateSecurityFinding`   | one try per matching JSON file; that file stops; earlier files' findings stay; a validation throw consumes an id and does not push; later files still run; the partial list is correlated and persisted                                    | none         |
| Parent `fs.exists`, `fs.mkdir`, or `fs.write` during persistence     | outside every scanner try; propagates; findings already written in this run stay, including earlier findings in the same category; remaining writes and categories do not run                                                              | none         |
| `validateSecurityAdapterMetadata` or `validateSecurityAdapterResult` | after that category's writes; throw leaves those files on disk and skips later categories                                                                                                                                                  | none         |
| `inside()` path traversal                                            | throws; not caught by the dependency try when it happens before `fs.exists`                                                                                                                                                                | none         |

No new fail-open or fail-closed policy is introduced. Partial persistence on
write failure is an existing limitation, not fixed here.

### 22.7 Security and trust invariants

Documented in section 3.8 and section 12. Additional P1K.7 clarifications:

- Secret scanner: path-only; `secretLikePath` from `project-path.ts`; evidence
  redacted; description exposes relative path (future hardening candidate).
- Empty stub categories must remain zero-finding adapters with full metadata.
- Adapter `readOnly` / `networkAccess` metadata does not skip persistence.
- `nodeFileSystem` symlink follow behavior unchanged.

### 22.8 Code size and SCC constraints

| Constraint             | Requirement                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Production file budget | each new module ≤250 effective preferred, ≤400 hard                                                                           |
| Function budget        | each function ≤40 preferred, ≤80 hard; runner orchestration split so no 188-line function remains                             |
| SCC after slice        | import-only `[3]`; re-export-inclusive `[4, 27, 3]` unchanged                                                                 |
| Structure test         | same style as `tests/legacy-subagent-task-record-p1j-structure.test.ts`: no `index.js` import from new leaves, measured sizes |

Forecast: `index.ts` drops by ~209 effective lines toward the P1K.7 row in
section 15 (remeasure on implementation).

### 22.9 Test strategy

**Before extraction (characterization, new or extended tests):**

- Default eight categories in exact order; assert eight adapter results.
- Caller order `["mcp", "dependency"]` and duplicate
  `["dependency", "dependency"]`.
- Shared counter: dependency then secret ids `sec-dep-1`, `sec-secret-2` (etc.).
- Correlation: higher, equal, and lower severity on same rule/evidence key.
- Secret: `.env` match, skip `node_modules`, evidence `[REDACTED]`, description
  contains relative path.
- Dependency: `*` / `latest` / `>=`; `^` not flagged; malformed JSON silent.
- Config: `.aif/` without `.aif/policy`.
- MCP: `allowGenericShell === true`; malformed JSON silent.
- Empty categories `source`, `extension`, `hook`, `agentic`: zero findings,
  one result each.
- Persisted JSON bytes and path layout under `.aif/security/findings/`.
- Partial persistence: simulate write failure after first finding (injected FS).
- CLI JSON and text for `security scan`.

**After extraction:** existing tests above plus `pnpm verify`; structure test
for six modules; `applicationCycles` unchanged.

### 22.10 Design First acceptance matrix

| Area                                          | Covered                    |
| --------------------------------------------- | -------------------------- |
| Public interfaces and compatibility           | section 22.2               |
| Component ownership (six modules)             | sections 3.8, 22.3–22.4    |
| Data flow scanner → correlation → persistence | section 22.5               |
| Success path                                  | section 22.5 sequence      |
| Failure paths and propagation                 | section 22.6               |
| Validation boundaries                         | sections 22.6, 3.8         |
| Partial write / no rollback                   | sections 22.6, 3.8         |
| Category and finding ordering                 | section 3.8                |
| Redaction and description-path behavior       | sections 3.8, 22.7         |
| Test strategy including negatives             | section 22.9               |
| Non-goals                                     | sections 10 (P1K.7), 22.11 |
| SCC topology and size budgets                 | section 22.8               |
| Diagrams                                      | sections 22.3–22.5, 7, 12  |

Maintainer approval of this matrix and section 3.8 decomposition is required
before any P1K.7 implementation pull request.

### 22.11 Non-goals (P1K.7)

- Implementing scanners for `source`, `extension`, `hook`, or `agentic`.
- Changing rule IDs, severities, scanners strings, or trust classes.
- Symlink hardening, transactional persistence, retries, or caching.
- Protocol schema or package export-map edits.
- Neutron, Approved Apply, Undo, or P1K.8+ slices.

### 22.12 Future work (not P1K.7)

- Redact or generalize secret-finding descriptions that include paths.
- Real scanners for stub categories (separate Design First).
- Stronger containment for `fs.list` traversal and symlink writes (section 12).

### 22.13 Implementation acceptance matrix (for the future implementation PR)

The implementation PR must satisfy all of the following (characterization
tests first, then move code):

1. All eight categories in exact default order when `categories` omitted.
2. Caller-supplied category order preserved; duplicate categories not deduped.
3. Shared `findingCounter` across categories in one invocation.
4. Finding ID prefixes `sec-dep-`, `sec-secret-`, `sec-cfg-`, `sec-mcp-` and
   deterministic lexicographic order after correlation.
5. Correlation: higher severity replaces lower; equal keeps first; lower does
   not replace higher.
6. Secret path exclusions and evidence `[REDACTED]`.
7. Description still interpolates relative path for secret findings.
8. Malformed dependency JSON is caught with read and
   `validateSecurityFinding` for the whole manifest: no throw, findings
   already accepted in that manifest stay, the counter is not rewound, and
   later dependency names in that file are skipped. Malformed MCP JSON is
   caught per file with that file's read and `validateSecurityFinding`: no
   throw, other MCP files continue, and a consumed id is not reused.
9. Dependency version matching: `*`, `latest`, `>=` only.
10. Config missing-policy when `.aif/` present without `.aif/policy`.
11. MCP `allowGenericShell === true` detection.
12. Empty scanner categories still return adapter results with `totalCount: 0`.
13. Persisted finding JSON: two-space indent, trailing newline, paths via
    `securityFindingPath`.
14. Directory creation when the parent is missing. Listing failures, parent
    `exists` / `mkdir` / `write` failures, and secret or config validation
    failures propagate. Dependency and MCP read, parse, and validation
    failures stay inside their existing catch boundaries.
15. Partial persistence when a write fails after earlier writes succeeded.
16. CLI JSON and text output unchanged for `security scan`.
17. No protocol or public export changes beyond re-export wiring.
18. No new SCC; structure tests and `applicationCycles` match section 22.8.
19. Six modules exist; `runLocalSecurityAdapters` body not a single 188-line
    function in any file.
20. Barrel re-exports `correlateSecurityFindings` and `runLocalSecurityAdapters`
    only; scanners stay internal.

### 22.14 Remaining risks

| Risk                                                  | Mitigation                                 |
| ----------------------------------------------------- | ------------------------------------------ |
| Behavior drift during mechanical move                 | characterization tests before edit         |
| Accidental scanner implementation for stub categories | explicit non-goals and tests               |
| Leaf imports barrel and recreates SCC                 | structure test forbids `index.js` import   |
| Oversized runner after split                          | measure each function in CI structure test |
| Silent "fix" of description-path leak                 | documented as future work only             |
