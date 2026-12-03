# Inloom delivery roadmap

Status: proposed future sequence. No dates or implementation authorization.

Inloom does not interrupt the active stabilization sequence (P1K.12 at
the inspected baseline). Start only after the owner reviews the relevant
existing Desktop, workspace, security and Apply readiness gates and
authorizes a phase-specific design. The existing enterprise C1-C6 and
Architecture Live Sync, Project Lantern, and Marketplace plans remain
canonical for their respective capabilities.

| Phase | Scope                                         | Exit gate                                                                         |
| ----- | --------------------------------------------- | --------------------------------------------------------------------------------- |
| I0    | Product boundary and migration decision       | Review legacy ADR, publication/license boundary, responsibilities                 |
| I1    | Minimal editor contract and engine prototypes | Comparable CodeMirror/Monaco benchmarks and accessibility; engine ADR             |
| I2    | Embedded read-only viewer                     | Scoped files, tabs, source ranges, existing diff and graph links; no writes       |
| I3    | Manual editing                                | Save, undo/redo, search, dirty state, conflict and recovery tests                 |
| I4    | Language and native services                  | Measured need, LSP/parser/search adapters, cancellable processes                  |
| I5    | AI-assisted development                       | Neutron proposals, scoped context, existing Apply and verified review             |
| I6    | Collaboration and learning                    | Architecture Live Sync, Project Lantern, reviewed handoffs and provenance         |
| I7    | Extensibility                                 | Existing Marketplace, compatibility, trust and capability gates                   |
| I8    | Native evolution                              | GPUI/Floem/native only if evidence justifies added cost                           |
| I9    | Optional extraction                           | Host-neutral SDK and standalone feasibility; separate demand and license decision |

I1 includes a minimal native feasibility experiment only if justified
by the design review; I8 is not a mandatory rewrite. I2 may precede
advanced language tooling. I3 manual saves are distinct from AI Apply.
I4 introduces Rust services only after profiling and avoids duplicating
existing workspace operations. Git and terminal/debug features require
explicit host capability and security design. I6 does not authorize
a new messaging runtime or real-time collaborative writes.

## First implementation action

When the owner authorizes I0/I1, audit current main and review this
proposal, agree source ownership and migration/publication rules, then
prepare System Design in the repository's existing design location.
Define the smallest editor port, fixture matrix, threat review and
benchmark acceptance gates. Do not install dependencies or implement
before design approval. No calendar estimate until the prototype scope
and reference hardware are known.
