# Desktop resilience basics

Status: proposed. This pull request asks for Project Owner approval.
Implementation is not part of this change and is not authorized by it.

Baseline verified on `main` at `e2173958adb27701db12df89ac23c23bd1bea391`
(2026-12-07). That commit is the renderer typecheck split. It does not add
an error boundary or theme persistence. The resilience facts below were
checked against that tree.

## Classification

Design review applies. This is a new user-facing recovery surface and a
persistence change for a user preference. `DESIGN_FIRST_POLICY.md` requires
full design review for new features and for persistence changes. The
behavior-preserving refactor track does not apply, because runtime behavior
changes. A short impact statement is for trivial fixes with no architectural
impact. Placing a boundary in the shell and storing a preference are not
that case.

The product behavior in the task is the proposal:

- a root boundary, and one boundary around each workspace view;
- the view boundary is applied in the existing view registry;
- the fallback is a heading, a short English message, and a "Try again"
  button that resets that boundary;
- the button comes from the existing design system;
- the fallback is designed against the dark theme first;
- no telemetry;
- the theme choice is stored locally, storage access is wrapped so a
  storage failure cannot throw into render, and the default is dark;
- tests cover the fallback, retry, focus, and a theme that survives remount.

This document records the boundaries, the rejected alternatives, and the
checks for the implementation pull request. It does not start that work.

## 1. Problem, scope, and acceptance

A render error in the desktop shell blanks the window. Theme choice lives
in component state and returns to dark on every restart.

The user is a person using the local Desktop shell. The value is that one
broken view leaves the rest of the window usable, a broken shell can be
redrawn without a report leaving the machine, and a chosen theme is still
selected after a restart.

| ID       | Acceptance criterion                                                                                                                                                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| DR-AC-01 | A component that throws during render, under the root boundary, shows the window fallback instead of an empty window.                                                                                                                                  |
| DR-AC-02 | A component that throws during render, under a workspace view, shows the view fallback. The shell around that view stays mounted.                                                                                                                      |
| DR-AC-03 | "Try again" resets only the boundary that caught the error and remounts its children. A child that can render shows its normal output.                                                                                                                 |
| DR-AC-04 | When a fallback appears, focus is on its heading.                                                                                                                                                                                                      |
| DR-AC-05 | Choosing light or dark, then remounting the shell state, shows the same choice. The first read, a missing value, an unknown value, and a storage throw all resolve to dark. A failed write does not throw and does not roll back the in-memory choice. |
| DR-AC-06 | The fallback does not display the exception, does not send it anywhere, and does not store it.                                                                                                                                                         |

Success for this slice is those six criteria on the desktop shell. No usage
metric is collected.

### Non-goals

- P1K.13 workspace composition bindings, and any other stage.
- Telemetry, remote error reports, log shipping, and console recording of
  the exception value.
- Showing a stack, a message from the exception, or a path from it.
- A Tauri store plugin, a file, a cookie, or any stored value other than
  the theme word.
- Unifying `.theme-light` with `[data-theme]`.
- A new design-system component, a router, or a client state library.
- Automatic retries, error boundaries inside each feature file, and Rust
  changes under `src-tauri`.
- Event-handler and async failures. A React render boundary does not catch
  those.
- Restoring focus to a control that existed before the throw. There is no
  triggering control.

## 2. Verified current behavior

Searches of `apps/desktop` found no `ErrorBoundary`, `componentDidCatch`,
or `getDerivedStateFromError`.

`apps/desktop/src/main.tsx` renders `App` inside `StrictMode`. `App` keeps
theme in React state:

```tsx
const [theme, setTheme] = useState<"dark" | "light">("dark");
```

That state is passed into `DesktopShell` as the class `theme-${theme}` on
`<main className="app-shell">`. `apps/desktop/src/styles.css` defines the
dark shell variables on `.app-shell` and overrides them under `.theme-light`.
`apps/desktop/src/design/tokens/colors.css` defines dark semantic tokens on
`:root` and again under `[data-theme="dark"]`, and light tokens under
`[data-theme="light"]`. Nothing in the shell sets `data-theme`. Design-system
controls therefore stay on the dark token set while the shell chrome follows
`.theme-light`. Session tokens are not stored in `localStorage`. A search of
the repository found no `localStorage` use in source. The readiness note in
`docs/desktop/V0_6_READINESS_AUDIT.md` still forbids putting session tokens
there.

`WorkspaceContent` calls `renderWorkspaceView`. That function is the only
dispatch. It selects one renderer from `workspaceViewRenderers`, which has
these 15 views: Overview, Open existing project, Adoption preview, Feature
intent, Bounded execution, Continuous loop, Neutron, New project, Foundation
workshop, Inspect, Doctor, Diff review, Timeline, Settings, and External
specialized pack review. `ConfirmRootChange` is rendered by the Overview
renderer, so it sits in the view slot, not beside the shell.

Theme changes from the top bar, Settings, and the command palette all call
the same `setTheme`. The command palette passes an updater function. Settings
passes `"dark"` or `"light"`. `WorkspaceThemeModel.setTheme` is typed as the
concrete value. `App` and `buildWorkspaceCommandOptions` also accept the
updater form.

Measured with `scripts/production-file-metrics.mjs` on the baseline commit:

| File                                           | Effective lines | Physical lines |
| ---------------------------------------------- | --------------: | -------------: |
| `apps/desktop/src/App.tsx`                     |             217 |            221 |
| `apps/desktop/src/workspace-view-registry.tsx` |             242 |            262 |
| `apps/desktop/src/WorkspaceContent.tsx`        |              15 |             17 |
| `apps/desktop/src/main.tsx`                    |              10 |             12 |
| `apps/desktop/src/DesktopShell.tsx`            |              85 |             88 |

The preferred production budget is 250 effective lines. The hard limit is 400. None of these files are over the hard limit.

Desktop depends on `@intentloom/protocol` and its own source. The shell must
not import `@intentloom/application`, `@intentloom/core`, or
`@intentloom/daemon`. React in the desktop app is 19.3. A render error
boundary in React 19 is still a class component.

```mermaid
flowchart TD
  main["main.tsx renders App"] --> app["App theme useState defaults to dark"]
  app --> shell["DesktopShell class theme-dark or theme-light"]
  shell --> chrome["Sidebar, top bar, command palette"]
  shell --> content["WorkspaceContent"]
  content --> registry["renderWorkspaceView"]
  registry --> view["The active workspace view"]
```

Solid lines are the verified render path. There is no boundary on it.

## 3. Proposed architecture

Add a desktop shell context at `apps/desktop/src/shell/`. The directory name
is the existing architecture noun. It is not a new `components` or `views`
tree, and it is not another loose file in `src/`, which is already over the
eight-file root limit. No `index.ts` barrel.

| Module                         | Role                                                            |
| ------------------------------ | --------------------------------------------------------------- |
| `shell/ShellErrorBoundary.tsx` | Class boundary. Exports `ShellErrorBoundary`.                   |
| `shell/shell-error-copy.ts`    | English fallback copy for the two scopes.                       |
| `shell/shell-theme-store.ts`   | Read and write the theme word. Suffix `-store`.                 |
| `shell/use-shell-theme.ts`     | Hook `useShellTheme`, same pattern as `use-neutron-session.ts`. |

`ShellErrorBoundary` props:

```ts
export interface ShellErrorBoundaryProps {
  readonly children: ReactNode;
  readonly scope: "window" | "view";
}
```

The window boundary wraps `App` in `main.tsx`, inside the existing
`StrictMode`. The view boundary wraps the renderer result inside
`renderWorkspaceView`, with React `key` set to the active `WorkspaceView`.
Changing views remounts that boundary. `App.tsx` does not gain a branch per
view.

A new view added to `workspaceViewRenderers` is covered because the wrap is
on the single dispatch function.

The shell context may import `design/components/core/Button.tsx` and React.
It must not import feature modules, `views/`, `neutron/`, `desktop-client`,
or platform packages. Feature modules must not import `shell/`. The
implementation pull request extends
`tests/architecture/desktop/desktop-feature-boundaries.test.ts` with that
ban. `design/` does not import `shell/`.

`App` replaces the theme `useState` with `useShellTheme`. The hook's setter
accepts both a theme word and an updater, so the top bar, Settings, and the
command palette keep their current calls.

```mermaid
flowchart TD
  main["main.tsx"] --> windowBoundary["ShellErrorBoundary scope window"]
  windowBoundary --> app["App via useShellTheme"]
  app --> store["shell-theme-store"]
  store --> storage["localStorage key intentloom.desktop.theme"]
  app --> shell["DesktopShell unchanged theme class"]
  shell --> chrome["Sidebar, top bar, command palette"]
  shell --> content["WorkspaceContent"]
  content --> registry["renderWorkspaceView"]
  registry --> viewBoundary["ShellErrorBoundary scope view"]
  viewBoundary --> view["The active workspace view"]
```

The registry file is at 242 effective lines. The wrap belongs in
`renderWorkspaceView` and must leave that file at or below 250 effective
lines. `App.tsx` must stay at or below 250 as well. New modules stay far
below the 400-line hard limit. No budget exception is proposed.

### Fallback

One fallback component, private to `ShellErrorBoundary.tsx`, reads copy by
scope.

| Scope    | Heading                      | Level | Message                                                |
| -------- | ---------------------------- | ----- | ------------------------------------------------------ |
| `window` | Something went wrong         | `h1`  | The window could not be drawn. Try again to reload it. |
| `view`   | This view could not be shown | `h2`  | The rest of the window is still available.             |

The button label is "Try again" for both scopes. It is the design-system
`Button`, `type="button"`, `variant="primary"`, `size="md"`. Primary is the
user-action tone. It is not a mutation control, so `mutation` stays unset.

`EmptyState` is the wrong surface: its title is a `div`, and the region is
`role="status"`. `Card` exposes an `h3` and no ref, so the window fallback
would be the wrong heading level and could not take focus. The fallback
therefore uses a native heading plus `Button`, and colors from existing
tokens: `--text-primary`, `--text-secondary`, and `--canvas`. Those `:root`
values are the dark theme. The fallback does not add a light-theme
treatment and does not set `data-theme`. Inside `.theme-light` it still
renders with the dark design tokens, matching every other design-system
control today.

The heading has `tabIndex={-1}`. When the fallback mounts, focus moves to
that heading. The container is `role="alert"` and is labelled by the
heading. The button is the only tab stop in the fallback. Focus is not
trapped. A view fallback leaves the sidebar and top bar in the tab order.

"Try again" clears the boundary error and remounts its children. It does
not reset daemon, project, or navigation state. The window button remounts
`App`, which reads the stored theme again. The view button remounts only
that view. If the child throws again, the same fallback returns. Nothing
retries by itself.

The fallback render path does not read the caught error. If the fallback
itself threw, React would remove the tree, so the fallback stays on the
static copy and the button.

### Theme storage

`shell-theme-store.ts` owns the key `intentloom.desktop.theme`. The only
stored strings are `dark` and `light`.

The store takes a storage object with `getItem` and `setItem`, defaulting
to `localStorage`, so tests can substitute a throwing store. Every call is
inside `try/catch`.

| Read result                        | Resolved theme |
| ---------------------------------- | -------------- |
| `"dark"` or `"light"`              | that value     |
| any other string, empty, or `null` | `dark`         |
| `getItem` throws                   | `dark`         |

`setItem` throws are swallowed. The hook still updates React state. The
next successful read returns dark if the write never landed. The hook does
not listen for storage events.

The initial hook state comes from one read. Restarting the webview, or
remounting `App`, reads it again. Default dark matches today's `useState`
initializer, so a machine with no key looks the same as it does now.

```mermaid
sequenceDiagram
  participant View
  participant Boundary as View boundary
  participant User
  View->>Boundary: render throws
  Boundary->>User: heading, message, and Try again
  Note over Boundary: focus is on the heading
  User->>Boundary: Try again
  Boundary->>View: remount children
```

```mermaid
sequenceDiagram
  participant User
  participant Hook as useShellTheme
  participant Store as shell-theme-store
  participant Storage as localStorage
  User->>Hook: set light
  Hook->>Store: write light
  Store->>Storage: setItem
  Note over Hook: App remounts
  Hook->>Store: read
  Store->>Storage: getItem
  Storage-->>Hook: light
```

```mermaid
sequenceDiagram
  participant Hook as useShellTheme
  participant Store as shell-theme-store
  participant Storage as localStorage
  Hook->>Store: read
  Store->>Storage: getItem
  Storage-->>Store: throws
  Store-->>Hook: dark
  Hook->>Store: write light
  Store->>Storage: setItem
  Storage-->>Store: throws
  Note over Hook: in-memory theme stays light
```

## 4. Domain language and dependency direction

The terms are the ones already in the shell: workspace view, desktop shell,
and theme. "Panel" in the task means a workspace view plus the surrounding
shell chrome. No new domain type is introduced. Desktop still does not own
application invariants.

Direction stays:

```text
main.tsx and App
  -> shell/
    -> design/components/core/Button.tsx
  -> DesktopShell
    -> WorkspaceContent
      -> workspace-view-registry
        -> shell/ShellErrorBoundary
        -> existing public feature entrypoints
```

No package public API changes. No protocol change. No daemon change.

## 5. Security, privacy, and failure

The stored value is a theme word on the desktop webview origin. It is not a
credential. The store must not read or write any other key. Session tokens
stay out of `localStorage`, as the readiness note already requires.

The caught error can contain paths or other local detail. The boundary
holds it only long enough to choose the fallback, then the fallback render
ignores it. It is not copied into state that the fallback reads, not
written to storage, not put in the DOM, and not sent on the network. There
is no telemetry hook.

A storage exception must not become a render exception. That would defeat
the boundary. The `try/catch` is the whole recovery for storage.

Retry is idempotent in the sense that a second press only remounts
children again. It does not submit a mutation.

| Risk                                               | Cause                                               | Impact                            | Likelihood                        | Severity            | Mitigation                                            | Contingency                             | Owner                                              | Trigger                                 | Status                    |
| -------------------------------------------------- | --------------------------------------------------- | --------------------------------- | --------------------------------- | ------------------- | ----------------------------------------------------- | --------------------------------------- | -------------------------------------------------- | --------------------------------------- | ------------------------- |
| Exception text appears in the window or in storage | Fallback interpolates the caught error              | Local detail is shown or saved    | Low if the copy stays static      | Medium              | Static copy. Tests assert the probe message is absent | Revert the implementation               | Frontend implementation, Project Owner accountable | Probe text visible in the fallback test | Open until implementation |
| Storage throw blanks the window                    | `getItem` or `setItem` escapes the store            | Theme init becomes a render error | Medium on a locked-down webview   | Medium              | `try/catch` returns dark or swallows the write        | Theme stays at the in-memory value      | Frontend implementation                            | Throwing storage test fails             | Open until implementation |
| View error still blanks the shell                  | Boundary placed below the shell or only at the root | The stated user problem remains   | Low if the registry wrap lands    | High for this slice | Root and view boundaries as drawn                     | Keep the shell mounted in the view test | Frontend implementation                            | View probe unmounts the sidebar         | Open until implementation |
| Registry grows past the preferred budget           | Wrap plus imports exceed 250 effective lines        | Quality gate or a harder review   | Low, measured headroom is 8 lines | Low                 | Recount before the implementation push                | Move no feature imports into `shell/`   | Frontend implementation                            | Metric above 250                        | Open until implementation |

Assumptions, labelled as such: the desktop webview provides `localStorage`;
one window does not need to sync theme to another; React 19 still requires
a class for this boundary. Issues: none are known in the current shell
beyond the blank window and the forgotten theme, which are the problem
statement, not a filed defect with a failing test. Dependencies: the
existing `Button`, the view registry, and Testing Library plus `vitest-axe`,
which are already in the workspace. No new package.

### Trade-off

A root boundary alone would be smaller and would still replace a blank
window, and it would also hide which view failed and remove the shell
chrome. A boundary inside each view file would duplicate the wrap and miss
the next view. The registry wrap is the smaller change that covers every
current and future `WorkspaceView`. Local web storage is smaller than a
Tauri plugin or a file, and it stays inside the shell. The cost is that a
cleared webview origin forgets the theme and returns to dark, which is the
same result as today.

Deferring the whole slice leaves the blank window and the reset theme as
they are. That remains available if this design is rejected.

## 6. Accessibility impact

Target for this web content: WCAG 2.2 Level AA, as in `ACCESSIBILITY.md`.
The fallback is part of the desktop webview, not a native control. Statuses
follow `ENGINEERING_LIFECYCLE.md`. The implementation recorded the checks
below in `tests/unit/desktop/shell-error-boundary.test.ts`. That run is
jsdom. It is not a headed desktop session.

| Check                                      | Plan                                                                                                                                              | Status                                                                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Semantic HTML                              | Native heading, paragraph, and `button`.                                                                                                          | PASS. The test sees `h1` or `h2`, the message, and the button.                                                       |
| Accessible name                            | Heading text and button name "Try again".                                                                                                         | PASS. `getByRole` finds those names.                                                                                 |
| Keyboard                                   | Button is in tab order. Heading is focused and is not a tab stop. No trap.                                                                        | PASS for that path. Focus lands on the heading. Tab reaches "Try again". Shift+Tab reaches the sibling control.      |
| Screen reader                              | `role="alert"` labelled by the heading, plus programmatic focus. One assistive technology is still required on the implementation build.          | BLOCKED. This checkout has no VoiceOver, NVDA, or TalkBack.                                                          |
| Contrast                                   | Fallback uses existing dark `--text-primary` on `--canvas`, and the existing primary `Button`. No new color pair. jsdom skips axe color-contrast. | BLOCKED for color contrast. jsdom has no canvas, so axe skips that rule. The other axe rules PASS on both fallbacks. |
| Text scaling                               | No fixed-height clip on the message.                                                                                                              | PENDING. The fallback sets no fixed height. A zoom pass was not run.                                                 |
| Reduced motion                             | No new animation. `Button` keeps its existing color transition.                                                                                   | NOT APPLICABLE for a new motion design                                                                               |
| Alternative text                           | No image. No decorative icon.                                                                                                                     | NOT APPLICABLE                                                                                                       |
| Error message                              | The message is text, not color alone. It does not expose the exception.                                                                           | PASS. The probe text is absent.                                                                                      |
| Touch target                               | `Button` `size="md"` uses `--control-h-md` (32px, 28px in compact density), at or above the 24px `--hit-min`.                                     | PENDING. The control uses that token. The rendered height was not measured in a browser.                             |
| Dialog, dragging, media, charts, streaming | The fallback is not those patterns.                                                                                                               | NOT APPLICABLE                                                                                                       |

`vitest-axe` ran on both fallbacks. Axe is one input. The keyboard path above
is the Testing Library sequence, not a physical keyboard on a Tauri window.
A screen reader pass remains BLOCKED until a checkout has VoiceOver, NVDA,
or TalkBack.

## 7. Migration and rollback

No migration. Absent storage is dark, which is the current initial state.
Rollback of a later implementation is reverting that pull request. A
leftover `intentloom.desktop.theme` key is unused once the reader is gone.
Nothing in the daemon or on disk needs to be undone.

## 8. Test strategy

Implementation tests wait for approval of this design. They belong under
`tests/unit/desktop/` and use Testing Library, in the jsdom desktop project.
They do not snapshot the fallback as the only evidence.

`shell-error-boundary.test.ts`

- A child that throws renders the view heading, the view message, and
  "Try again". The exception text is absent.
- The same case with `scope="window"` renders the window heading and
  message.
- After the child is allowed to render, activating "Try again" shows the
  child output and hides the fallback.
- On the throw render, `document.activeElement` is the fallback heading.
- A view-scope render can sit beside a sibling labelled as shell chrome,
  and that sibling remains after the throw.

`shell-theme-store.test.ts`

- Render a probe that uses `useShellTheme`, set light through the control,
  unmount, render again, and read light.
- A missing key, `"system"`, `""`, and a throwing `getItem` render dark.
- A throwing `setItem` still shows the new in-memory theme and does not
  fail the render.

The store tests pass a fake storage object. They do not stub a global after
the fact when an argument will do.

Regression risk: theme updater used by the command palette, Settings passing
a concrete theme, and the shell class `theme-dark` / `theme-light`. The
implementation should keep the existing shell architecture tests green,
including the `App` and registry line budgets.

Manual checks in the implementation pull request: keyboard from the fallback
button back to the sidebar for a view failure, and one screen reader if a
tool is available. This design pull request has no UI to run.

### Trace

| Criterion | Scenario                                     | Evidence, after implementation |
| --------- | -------------------------------------------- | ------------------------------ |
| DR-AC-01  | Window scope, throwing child                 | `shell-error-boundary.test.ts` |
| DR-AC-02  | View scope, sibling chrome remains           | same file                      |
| DR-AC-03  | Retry after the child can render             | same file                      |
| DR-AC-04  | Focus on the heading                         | same file                      |
| DR-AC-05  | Remount, invalid read, throwing storage      | `shell-theme-store.test.ts`    |
| DR-AC-06  | Probe message absent, no network in the test | boundary test assertion        |

Existing suite on the baseline is the implementation's starting point. This
design pull request does not claim a new product test run beyond repository
verification of the document change.

## 9. Planning

Task triage for the resilience work, scored before this document was
written. Environment: Cursor. Delegation was not authorized, so the reading
stayed in this session.

```text
Task: Desktop resilience basics
Environment: Cursor
Score: 7/10
Blast Radius: 2
Ambiguity: 1
Risk: 1
Verification: 2
Unknowns: 1
Recommended Model: frontier
Reasoning Effort: high
Context Budget: large
Delegation: none
Approval Required: yes, this design
Stop Condition: design pull request opened; no implementation
```

Blast radius is 2 because an implementation touches the shell entry, the
view registry, the new shell modules, the boundary test, and the theme
test. Ambiguity is 1 because the task fixed the behavior and the remaining
placement choices have a default in this document. Risk is 1 because the
change is user-visible and stores only a theme word. Verification is 2
because the repository gate is `pnpm verify`. Unknowns are 1 because the
shell, registry, tokens, and tests were read directly.

RACI for this small slice: the AI coding agent is Responsible for the
design document and, after approval, for the implementation. The Project
Owner is Accountable and is the only approver. An Independent Reviewer
reviews the implementation diff and its tests. One person may hold more
than one role. No calendar estimate is part of this proposal. The
implementation is a single follow-up pull request with the files in
section 3 and the tests in section 8.

SWOT, short because this is one shell slice and not a product direction:

- Strength: the registry is already the only view dispatch, and dark is
  already the default theme.
- Weakness: shell chrome and design tokens use two theme mechanisms, so the
  fallback follows the design tokens only.
- Opportunity: later views inherit the boundary without a new `App` branch.
- Threat: a fallback that prints the exception would leak local detail.
  The static copy is the mitigation.

Definition of done for the later implementation: the acceptance criteria
above, budgets held, `pnpm verify` passed, accessibility rows updated from
PENDING to the observed status, and a Duty Watch handoff. This design is
done when the Project Owner approves or rejects it.

## 10. Decision requested

Approve this design, or reject it with the criteria that should change.
Approval authorizes one implementation pull request that links this
document. A material deviation needs another review before that
implementation continues. This document does not approve itself.
