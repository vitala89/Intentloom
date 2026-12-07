# Project Weft: Desktop experience direction

Status: proposed, documentation only, 2026-12-07. This is a future experience
brief for [Project Weft](../vision/PROJECT_WEFT.md), not a final design system
or a change to the approved [Desktop Design Brief](DESIGN_BRIEF.md).
Use [Engineering Workspace UX](ENGINEERING_WORKSPACE_UX.md) as the existing
experience contract. The current Desktop sketches and v0.6 scope remain
unchanged. No new screen or capability is authorized by this document.

## Experience goals

Make routine engineering actions quick, predictable, calm and inspectable.
At every point the user can answer: which project, which task or session,
what is happening, what is blocked, what evidence exists, and what action
requires authority. Optimize for actual workflows, not dashboard decoration.

Use an original Intentloom identity, dark-first with a fully equivalent
light theme, neutral work surfaces and restrained violet/indigo accents
consistent with the existing brief. Final tokens, type, spacing, density
and iconography require design-system handoff and approval. Use color,
text and shape together for semantic states. Preserve existing visual and
accessibility guidance; do not imply that these proposed choices are shipped.

## Shell and interaction

Candidate desktop layout:

```text
+---------------------------------------------------------------+
| Project switcher | Search / command palette | Context / state |
+------------------+----------------------------+---------------+
| Navigation       | Main work view             | Inspector     |
|                  | List / board / timeline    | Properties    |
| Workspace        | or selected task/session   | Dependencies  |
| Engineering      |                            | Evidence      |
| Knowledge        |                            | Activity      |
| Settings         |                            | Approvals     |
+------------------+----------------------------+---------------+
| Selected root | Daemon / read-only state | Useful run status  |
+---------------------------------------------------------------+
```

The navigation groups are conceptual, not a replacement for existing
information architecture. Keep MVP screens in their approved navigation.
Show future sections only in explicitly labelled prototypes. Use compact
collapsible navigation, project switching with root confirmation, breadcrumbs,
contextual menus, favorites, recently visited items, optional tabs, resizable
panels, and peek/inspector views without losing list selection or scroll.
Collapse the inspector in narrow windows; test keyboard and screen-reader
navigation across panels. Persist harmless view preferences locally where
approved; never persist credentials or treat UI preferences as permission.

Keyboard-first with discoverable shortcuts, searchable command palette,
context-aware actions, visible focus, native menu conventions, and alternatives
for mouse and assistive technology. Candidate shortcuts such as Cmd/Ctrl+K for
the palette require conflict checks with existing Desktop and editor commands,
OS conventions, and keyboard layouts. A command invokes the same application
operation as its visible counterpart; unavailable and dangerous actions must
not be made executable by a shortcut.

## Future information architecture

Organize surfaces around user jobs rather than internal package names:

- Workspace: Overview, Inbox, Plans and Tasks, Roadmap, work dependencies.
- Engineering: Agent Workspace, sessions, task graph, evaluations, reviews,
  approvals, security, quality and evidence.
- Knowledge: documents, architecture, skills, memory and Duty Watch.
- Development: project connections, settings, and separately approved Inloom.

Reconcile these labels with the existing Engineering Workspace UX before
design sign-off. Use progressive disclosure; do not force every user to
see all surfaces, and never hide material cross-functional risks.

## Core journeys

### Work intake and planning

Create or import a proposed work item, inspect triage suggestions, edit
requirements and acceptance criteria, examine dependencies and risk, and see
the required design/review route. Display status, priority, owner, agent,
blocked-by links, evidence and freshness. A task may be inspected in place
or opened as a full detail page. Lists, boards, timelines and dependency graphs
are alternate projections of the same work contracts. Filters, grouping and
saved views should preserve stable IDs and navigation context.

Avoid drag-only interactions: provide equivalent keyboard and explicit menu
actions. Any status-changing or assignment action is enabled only when the
owning operation supports it. A planning status is not execution permission.

### Agent collaboration and session inspector

Show agent role separately from provider/model, capability and session state.
Explain dependency and scheduling decisions. Distinguish queued, running,
blocked, paused, cancelled, failed and verified as supported by real contracts.
A graph view should have an accessible list or table equivalent.

A session inspector may expose Overview, Activity, Context, Diff, Checks,
Handoff and Approvals. Surface bounded logs, sources, timestamps, tested
revision and resource use only when measured. Support cancel, pause, resume,
retry or redirect only with actual capabilities and clear consequences.
A completed run is not an accepted change. Provide a structured next-action
handoff and never display hidden reasoning or raw secrets.

### Review and security

Review exact change, affected files, linked requirement and design revision,
test results, independent review, risk findings and requested permission.
Separate preview, approval, apply, verification and recovery. Show unsupported,
stale, revoked, missing or rejected evidence clearly. Confirm project root,
scope, destination and irreversible effects before applicable mutations.
After a failure show safe recovery, not a fabricated success.

The Security Center is a candidate view of existing and later security
contracts, not a new enforcement layer. Show finding provenance, scope,
severity, permissions and remediation proposals. Sensitive values are redacted.

### Documents, Inbox and activity

Browse Git-backed documents and related work without a competing truth store.
Show revision, source and approval state, links to tasks, history and diff.
Provide read-only previews first. Editing requires reviewed mutation authority.
Inbox highlights required action and why it was routed, with deduplication,
filtering, acknowledgement and snooze only as supported. Avoid notifications
for every event; preserve quiet hours and privacy rules from the enterprise plan.

## Required states and accessibility

Design all supported surfaces for loading, empty, disconnected, stale,
unsupported, error, partial result, permission denied, conflict, cancellation,
retry and recovery. Distinguish planned capability from unavailable data.
Never invent progress percentages, success rates, cost or productivity
metrics. Provide meaningful status announcements and accessible names.

Follow [Accessibility](../governance/ACCESSIBILITY.md) and
[React best practices](../governance/REACT_BEST_PRACTICES.md): WCAG 2.2 AA
target, keyboard operation, logical focus and return, screen-reader support,
contrast, reduced motion, non-color status cues, zoom and text scaling,
accessible tables and alternatives to graphs and drag-and-drop. Check actual
macOS, Windows and Linux window behaviors before sign-off. Automated checks
do not replace manual assistive-technology evidence.

## Design First handoff and evaluation

The designer and architect should deliver original editable design sources,
token specifications for both themes, component variants, navigation and
state maps, responsive layouts, annotated accessibility behavior, and
clickable prototypes for the core journeys. Mark each frame using the scope
labels in the approved brief. Reconcile every active control with a real
operation/capability or label it future. Keep the approved v0.6 flow separate.

Evaluate representative tasks: open a local project, find a blocked work item,
inspect an agent's handoff, locate exact review evidence, and recover from a
stale or denied action. Measure task completion, errors, keyboard reachability,
context retention and perceived clarity with consenting participants; define
performance and responsiveness budgets in the later design. No hidden
telemetry. Test both themes, narrow/wide windows, keyboard-only and screen
readers. Record observed findings rather than claiming conformance from
mockups.

A later implementation design must specify typed viewmodels, operation
ownership, security boundaries, failure behavior, test cases and migration
where applicable. React/Tauri remains the existing Desktop stack. No new UI
library, storage choice, public API, package or release is selected here.
Project Owner approval of a concrete design revision is required before
implementation.
