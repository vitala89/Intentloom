# Desktop source layout

Status: proposed. This pull request asks for Project Owner approval.
Implementation is not part of this change and is not authorized by it.

Baseline verified on `main` at `bbe1110616fb4841fdd39f69a69a874d8c98c076`
(2026-12-07, Europe/Berlin). That commit is the Project Weft documentation
merge. The layout facts below were checked against that tree.

## Verified differences from the task brief

The brief matches the tree on the stylesheet, the hooks, the root size,
and the three directories it names. `styles.css` is 1992 physical lines.
Seven `use-*` hooks sit in the source root. The source root has 41
tracked files, which is the "about 40" count. `features/`, `neutron/`,
and `views/` all exist. Two facts differ, and this document follows the
tree:

- There are 16 modules whose names start with `desktop-client`, not 17.
  `desktop-client-neutron-verification-retry.ts` is one of the 16. The
  facade does not spread it; `desktop-client-neutron-approve-apply.ts`
  imports it.
- `apps/desktop/src/shell/` already exists. PR #694 added four modules
  there: `ShellErrorBoundary.tsx`, `shell-error-copy.ts`,
  `shell-theme-store.ts`, and `use-shell-theme.ts`. The root is not only
  the three directories named in the brief. `design/` is the fifth
  top-level directory.

## Classification

Design review applies. This is a boundary change for the Desktop source
tree. `DESIGN_FIRST_POLICY.md` keeps the full gate for boundary changes.
The behavior-preserving refactor track does not skip this design pull
request. That track allows an implementation pull request to skip a
separate design only when behavior and public contracts stay the same.
This change still needs the design on its own, because the directory
boundaries and the import rules are the decision.

The two later pull requests are behavior-preserving moves. They do not
change runtime behavior, the Tauri command surface, or the protocol.

Task triage for this design: score 4/10 (blast radius 0, ambiguity 1,
risk 0, verification 2, unknowns 1). Role `mid`, medium effort, no
delegation. Grilling does not apply: the brief has one reading, and the
file set is the design document plus the handoff.

## 1. Problem, scope, and acceptance

`apps/desktop/src` holds 41 files in the package root. Naming conventions
allow eight root files besides `index.ts`. The extra files are
grandfathered in `docs/governance/file-name-exceptions.json`, and that
list may only shrink. Three product trees (`features/`, `neutron/`,
`views/`) plus `shell/` and `design/` describe the same application.
`views/` is the temporary home recorded in `REACT_BEST_PRACTICES.md`.
Application CSS lives in one 1992-line `styles.css`.

The user is a maintainer or agent placing the next Desktop file. The
value is one place for the shell, one place for the Tauri client, one
place for the design system, and a feature folder that does not import
its siblings.

| ID        | Acceptance criterion                                                                                                                                                                                                                                     |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DSL-AC-01 | After the first implementation pull request, the tracked files directly under `apps/desktop/src` are `main.tsx`, `vite-env.d.ts`, and `styles.css`. After the second, `styles.css` is gone.                                                              |
| DSL-AC-02 | `shared/ipc` does not import `app/`, `features/`, or `neutron/`, except `desktop-client-neutron-approve-apply.ts` may import `neutron/mutation/recovery/neutron-mutation-recovery-controller.ts`.                                                        |
| DSL-AC-03 | A feature does not import `app/`, `neutron/`, or another feature. `features/doctor` may import `external-specialized-pack-doctor-integration.ts`. `features/foundation/*` may import other files under `features/foundation/`.                           |
| DSL-AC-04 | `shared/ui` does not import `app/`, `features/`, or `neutron/`.                                                                                                                                                                                          |
| DSL-AC-05 | Existing Desktop unit tests pass. Import paths may change. Assertions stay.                                                                                                                                                                              |
| DSL-AC-06 | No new directory is deeper than three levels below `src/`. The move does not add `lib`, `components`, or `views`. The grandfathered `design/components` and `views` directory exceptions are removed in the pull request that deletes those directories. |
| DSL-AC-07 | The Neutron subfeature tree and the cross-subfeature allowlist in `tests/architecture/desktop/desktop-neutron-boundaries.test.ts` stay as they are.                                                                                                      |
| DSL-AC-08 | Design-system CSS still loads before application CSS. Class names used by the current components still apply. The move adds no remote font, icon, or script URL.                                                                                         |
| DSL-AC-09 | Tauri command name strings and `@intentloom/protocol` imports inside the moved client modules stay byte-for-byte the same.                                                                                                                               |
| DSL-AC-10 | No file under the P1K.13 workspace-composition design, and no application package file for that stage, is edited. `workspace-composition.ts` in the Desktop root is the shell model and may move.                                                        |

Success is those ten criteria across the two implementation pull
requests. This design pull request meets none of them in code. It
records them.

### Non-goals

- P1K.13 workspace composition bindings, and any other stage.
- A router, a global client state library, or a React context for shell
  state.
- Renaming modules so the filename repeats its directory. Existing
  basenames stay. Naming conventions apply the context prefix to new
  files.
- An `index.ts` barrel under `app/`, `features/`, `shared/`, or `neutron/`.
- Empty `api/` directories.
- A directory named `lib`.
- Moving Neutron under `features/`.
- Adding `ui/`, `model/`, or `api/` under `features/foundation/workshop`,
  `blueprint`, or `scaffold`.
- Retokenizing `styles.css`, replacing the Inter stack on `:root`, or
  reconciling `.theme-light` with `[data-theme]`.
- Adding `dependency-cruiser`, or upgrading TypeScript to 7.1.
- Editing Rust under `src-tauri`, the capability files, or the protocol.
- A visual redesign.

## 2. Verified current architecture

Package source root: `apps/desktop/src`. Vite enters through
`apps/desktop/index.html`, which loads `/src/main.tsx`. `main.tsx` loads
`design/styles.css`, then `styles.css`, and renders `App` inside
`ShellErrorBoundary` with `scope="window"`.

```text
apps/desktop/src/
  41 root files
  design/          tokens, fonts, icons, assets, components/<group>
  features/        adoption, external-specialized-pack, foundation/{workshop,blueprint,scaffold}
  neutron/         activity, graph, result, session, mutation/{proposal,review,recovery}
  shell/           error boundary, error copy, theme store, use-shell-theme
  views/           20 permitted root files
```

`design/styles.css` is 9 lines. `styles.css` is 1992 lines. Its `:root`
sets an Inter stack and the hardcoded colors `#f4f7ff` and `#090d18`.
Comment banners inside it mark the skip link, the cancel button, the
root-confirmation overlay, the reconnect notice, the command-palette
trigger, the command palette, and the settings page. The rest of the
file is shell and view rules without a banner.

`design/components/` contains eleven groups, each with at least one
file: `brand`, `code`, `core`, `data`, `evidence`, `forms`, `layout`,
`navigation`, `overlays`, `states`, and `status`. ADR-0044 records the
first six as the imported set and the last five as not imported. The
tree now contains all eleven. This design does not amend that sentence
by itself. The move includes the files that are there.

The shell composition path is the one in `REACT_BEST_PRACTICES.md`
section 6. `workspace-view-registry.tsx` maps these 15 `WorkspaceView`
ids: Overview, Open existing project, Adoption preview, Feature intent,
Bounded execution, Continuous loop, Neutron, New project, Foundation
workshop, Inspect, Doctor, Diff review, Timeline, Settings, and
External specialized pack review. `DoctorView.tsx` imports
`hasExternalSpecializedPackDoctorFindings` from
`external-specialized-pack-doctor-integration.ts`.
`desktop-client-neutron-approve-apply.ts` imports the type
`NeutronMutationRecoveryPorts` from
`neutron-mutation-recovery-controller.ts`.

`tests/architecture/desktop/desktop-feature-boundaries.test.ts` already
forbids a feature from importing another feature, `views/`, `neutron/`,
`shell/`, or the shell root files. It forbids `design/` and
`desktop-client*` from importing a feature or `shell/`. Neutron's own
test allows the one recovery-controller import from a `desktop-client*`
module.

No current `grandfatheredBaselines` entry names an `apps/desktop/src`
file. Two historical `existing-oversized-growth` records still name
`apps/desktop/src/App.tsx`. They record past pull requests. The move
does not edit them.

```mermaid
flowchart TD
  html["index.html loads src/main.tsx"] --> css["design/styles.css then styles.css"]
  html --> boundary["shell/ShellErrorBoundary scope window"]
  boundary --> app["App.tsx"]
  app --> shell["DesktopShell, sidebar, top bar, content"]
  shell --> registry["workspace-view-registry.tsx"]
  registry --> features["features public entrypoints"]
  registry --> neutron["neutron/NeutronWorkspace"]
  registry --> views["views workspace screens"]
  features --> clients["root desktop-client modules"]
  neutron --> clients
  views --> clients
  clients --> tauri["invoke in desktop-client.ts"]
  tauri --> daemon["authenticated local daemon"]
```

Solid lines are the verified render and call path on this baseline.

## 3. Proposed architecture

```text
apps/desktop/src/
  main.tsx
  vite-env.d.ts
  app/
    shell/
    providers/
    view-registry/
    contributions/
  features/
    <feature>/
      ui/
      model/
      api/          only when that feature owns a call module
    foundation/
      workshop/     unchanged depth, no ui/model/api child
      blueprint/
      scaffold/
  neutron/          unchanged
  shared/
    ipc/
    ui/
```

`main.tsx` and `vite-env.d.ts` stay in the source root. `index.html`
loads `/src/main.tsx`. Those two files are the package entry and the
Vite ambient types. The root has no `index.ts`.

`app/shell` is presentation and the window boundary: `App`,
`DesktopShell`, the sidebar, the top bar, the content frame, the
command palette, the root-change confirmation, the error boundary, the
theme store, and the command-option list.

`app/providers` builds the workspace composition model and the hooks
that own connection, doctor, project selection, operation cancellation,
and root-bound reads. The directory is the home of those modules.
`workspace-composition.ts` remains a typed prop model. This design does
not add a React context, and `REACT_BEST_PRACTICES.md` section 6 still
forbids one.

`app/view-registry` is the typed `WorkspaceView` map, the navigation
catalog, and `createWorkspaceViewActions`.

`app/contributions` holds the four extension host modules that today
live in `views/` and are imported by unit tests: `command-registry.ts`,
`panel-registry.ts`, `extension-settings.ts`, and
`view-sandbox-protocol.ts`. They are shell extension points. They are
not a workspace view and they are not a Tauri client.

`features/<feature>/ui` holds components. `model` holds view models,
parsers, and copy that belong to that feature. `api` is the feature's
own call module when one exists apart from `shared/ipc`. No such module
exists on this baseline, so the implementation creates no empty `api/`
directory.

`shared/ipc` is the Tauri client: `desktop-client.ts`, the facade, and
every `desktop-client-*` module.

`shared/ui` is the design system. `design/components/<group>` flattens
to `shared/ui/<group>` so the path stays within three directories and
the forbidden directory name `components` goes away.
`scripts/desktop/generate-design-icons.mjs` writes
`src/design/icons/glyphs.ts` today. The first implementation pull
request points that output at `shared/ui/icons/glyphs.ts` in the same
change as the move.

`shared/lib` is not created. Section 8 records why.

Neutron stays at `apps/desktop/src/neutron`. `neutron/mutation/review`
is already three directories below `src`. `features/neutron/mutation/review`
would be four. The depth limit in `scripts/check-file-names.mjs` is 3.
Foundation's workshop, blueprint, and scaffold directories are already
at that limit, so they do not gain `ui/`, `model/`, or `api/`. Their
files stay in the subfeature. A component file remains the `ui` role
and a `*-view-helpers` or viewmodel file remains the `model` role by
its name.

```mermaid
flowchart TD
  entry["src/main.tsx and vite-env.d.ts"] --> appShell
  subgraph appBox [app]
    appShell["shell"]
    appProviders["providers"]
    appRegistry["view registry"]
    appContributions["contributions"]
  end
  appRegistry --> featureEntry["feature public entrypoints"]
  appRegistry --> neutronRoot["neutron/NeutronWorkspace"]
  featureEntry --> featureUi["features/feature/ui"]
  featureUi --> featureModel["features/feature/model"]
  subgraph sharedBox [shared]
    ipc["ipc desktop-client and Tauri invoke"]
    ui["ui tokens, fonts, icons, component groups"]
    lib["lib is not created"]
  end
  featureUi --> ipc
  featureUi --> ui
  neutronRoot --> ipc
  neutronRoot --> ui
  appShell --> ui
  ipc --> protocol["@intentloom/protocol"]
  ipc --> tauri["Tauri command"]
```

The `lib` node is the requested bucket. The implementation does not
create that directory. The other nodes are the directories the two
pull requests create or leave in place.

## 4. Where each current root file goes

Basenames stay. The target path is under `apps/desktop/src/`.

| Current file                                   | Target path                                                  |
| ---------------------------------------------- | ------------------------------------------------------------ |
| `App.tsx`                                      | `app/shell/App.tsx`                                          |
| `ConfirmRootChange.tsx`                        | `app/shell/ConfirmRootChange.tsx`                            |
| `DesktopShell.tsx`                             | `app/shell/DesktopShell.tsx`                                 |
| `WorkspaceContent.tsx`                         | `app/shell/WorkspaceContent.tsx`                             |
| `WorkspaceSidebar.tsx`                         | `app/shell/WorkspaceSidebar.tsx`                             |
| `WorkspaceTopbar.tsx`                          | `app/shell/WorkspaceTopbar.tsx`                              |
| `desktop-bridge-status.ts`                     | `app/providers/desktop-bridge-status.ts`                     |
| `desktop-client-adoption-apply.ts`             | `shared/ipc/desktop-client-adoption-apply.ts`                |
| `desktop-client-adoption-decisions.ts`         | `shared/ipc/desktop-client-adoption-decisions.ts`            |
| `desktop-client-adoption-plan.ts`              | `shared/ipc/desktop-client-adoption-plan.ts`                 |
| `desktop-client-adoption-prepared-plan.ts`     | `shared/ipc/desktop-client-adoption-prepared-plan.ts`        |
| `desktop-client-bounded-execution.ts`          | `shared/ipc/desktop-client-bounded-execution.ts`             |
| `desktop-client-continuous-loop.ts`            | `shared/ipc/desktop-client-continuous-loop.ts`               |
| `desktop-client-facade.ts`                     | `shared/ipc/desktop-client-facade.ts`                        |
| `desktop-client-feature-intent.ts`             | `shared/ipc/desktop-client-feature-intent.ts`                |
| `desktop-client-foundation-scaffold.ts`        | `shared/ipc/desktop-client-foundation-scaffold.ts`           |
| `desktop-client-neutron-approve-apply.ts`      | `shared/ipc/desktop-client-neutron-approve-apply.ts`         |
| `desktop-client-neutron-review.ts`             | `shared/ipc/desktop-client-neutron-review.ts`                |
| `desktop-client-neutron-status.ts`             | `shared/ipc/desktop-client-neutron-status.ts`                |
| `desktop-client-neutron-verification-retry.ts` | `shared/ipc/desktop-client-neutron-verification-retry.ts`    |
| `desktop-client-neutron.ts`                    | `shared/ipc/desktop-client-neutron.ts`                       |
| `desktop-client-specialized-pack-external.ts`  | `shared/ipc/desktop-client-specialized-pack-external.ts`     |
| `desktop-client.ts`                            | `shared/ipc/desktop-client.ts`                               |
| `desktop-daemon-ready.ts`                      | `app/providers/desktop-daemon-ready.ts`                      |
| `desktop-operation-lifecycle.ts`               | `app/providers/desktop-operation-lifecycle.ts`               |
| `desktop-workspace-loaders.ts`                 | `app/providers/desktop-workspace-loaders.ts`                 |
| `desktop-workspace-view-actions.ts`            | `app/view-registry/desktop-workspace-view-actions.ts`        |
| `main.tsx`                                     | `main.tsx`                                                   |
| `styles.css`                                   | removed at the end of the second pull request; see section 6 |
| `use-desktop-connect.ts`                       | `app/providers/use-desktop-connect.ts`                       |
| `use-desktop-doctor.ts`                        | `app/providers/use-desktop-doctor.ts`                        |
| `use-project-selection.ts`                     | `app/providers/use-project-selection.ts`                     |
| `use-workspace-daemon-session.ts`              | `app/providers/use-workspace-daemon-session.ts`              |
| `use-workspace-operation.ts`                   | `app/providers/use-workspace-operation.ts`                   |
| `use-workspace-project-reads.ts`               | `app/providers/use-workspace-project-reads.ts`               |
| `use-workspace-status.ts`                      | `app/providers/use-workspace-status.ts`                      |
| `vite-env.d.ts`                                | `vite-env.d.ts`                                              |
| `workspace-command-options.ts`                 | `app/shell/workspace-command-options.ts`                     |
| `workspace-composition.ts`                     | `app/providers/workspace-composition.ts`                     |
| `workspace-navigation.ts`                      | `app/view-registry/workspace-navigation.ts`                  |
| `workspace-view-registry.tsx`                  | `app/view-registry/workspace-view-registry.tsx`              |

`desktop-bridge-status.ts`, `desktop-daemon-ready.ts`,
`desktop-operation-lifecycle.ts`, and `desktop-workspace-loaders.ts`
import `WorkspaceInspectStatus` or call the client and then write shell
state. They stay in `app/providers`. Putting them in `shared/ipc` would
make `shared` import the navigation vocabulary, which is above it.

### Directories that are not root files

| Current path                                                                              | Target path                                                          | Pull request                |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------- |
| `shell/ShellErrorBoundary.tsx`                                                            | `app/shell/ShellErrorBoundary.tsx`                                   | first                       |
| `shell/shell-error-copy.ts`                                                               | `app/shell/shell-error-copy.ts`                                      | first                       |
| `shell/shell-theme-store.ts`                                                              | `app/shell/shell-theme-store.ts`                                     | first                       |
| `shell/use-shell-theme.ts`                                                                | `app/shell/use-shell-theme.ts`                                       | first                       |
| `views/CommandPaletteModal.tsx`                                                           | `app/shell/CommandPaletteModal.tsx`                                  | first                       |
| `views/command-registry.ts`                                                               | `app/contributions/command-registry.ts`                              | first                       |
| `views/panel-registry.ts`                                                                 | `app/contributions/panel-registry.ts`                                | first                       |
| `views/extension-settings.ts`                                                             | `app/contributions/extension-settings.ts`                            | first                       |
| `views/view-sandbox-protocol.ts`                                                          | `app/contributions/view-sandbox-protocol.ts`                         | first                       |
| `design/tokens/`, `design/fonts/`, `design/icons/`, `design/assets/`, `design/styles.css` | `shared/ui/` with the same child names                               | first                       |
| `design/components/<group>/`                                                              | `shared/ui/<group>/`                                                 | first                       |
| `views/OverviewView.tsx`                                                                  | `features/overview/ui/OverviewView.tsx`                              | second                      |
| `views/OpenExistingProjectView.tsx`                                                       | `features/open-existing-project/ui/OpenExistingProjectView.tsx`      | second                      |
| `views/FeatureIntentView.tsx`                                                             | `features/feature-intent/ui/FeatureIntentView.tsx`                   | second                      |
| `views/BoundedExecutionView.tsx`                                                          | `features/bounded-execution/ui/BoundedExecutionView.tsx`             | second                      |
| `views/BoundedExecutionResultCards.tsx`                                                   | `features/bounded-execution/ui/BoundedExecutionResultCards.tsx`      | second                      |
| `views/bounded-execution-view-helpers.ts`                                                 | `features/bounded-execution/model/bounded-execution-view-helpers.ts` | second                      |
| `views/ContinuousLoopView.tsx`                                                            | `features/continuous-loop/ui/ContinuousLoopView.tsx`                 | second                      |
| `views/ContinuousLoopResultCards.tsx`                                                     | `features/continuous-loop/ui/ContinuousLoopResultCards.tsx`          | second                      |
| `views/continuous-loop-view-helpers.ts`                                                   | `features/continuous-loop/model/continuous-loop-view-helpers.ts`     | second                      |
| `views/NewProjectView.tsx`                                                                | `features/new-project/ui/NewProjectView.tsx`                         | second                      |
| `views/InspectView.tsx`                                                                   | `features/inspect/ui/InspectView.tsx`                                | second                      |
| `views/DoctorView.tsx`                                                                    | `features/doctor/ui/DoctorView.tsx`                                  | second                      |
| `views/DiffView.tsx`                                                                      | `features/diff-review/ui/DiffView.tsx`                               | second                      |
| `views/TimelineView.tsx`                                                                  | `features/timeline/ui/TimelineView.tsx`                              | second                      |
| `views/SettingsView.tsx`                                                                  | `features/settings/ui/SettingsView.tsx`                              | second                      |
| `features/adoption/`, `features/external-specialized-pack/`, `features/foundation/`       | same paths                                                           | neither; depth already used |
| `neutron/`                                                                                | same path                                                            | neither                     |

The second pull request deletes `views/` when it is empty and removes
that path from the permitted-view allowlist and from
`file-name-exceptions.json`.

## 5. Import rules

The rules below are the dependency-cruiser form of the direction. This
repository does not run dependency-cruiser.
`docs/architecture/packages-stabilization/audit-follow-up-slices.md`
defers that tool until a stable `typescript >= 7.1` release, because
dependency-cruiser 18.9 rejects the TypeScript 7.0 series and deprecates
its `swc` parser. The implementation pull requests enforce these rules
in `tests/architecture/desktop/desktop-feature-boundaries.test.ts` and
`tests/architecture/desktop/desktop-neutron-boundaries.test.ts`.
`scripts/check-dependencies.mjs` keeps the existing cycle and workspace
layer checks. Neither implementation pull request adds the package.

`app` may import `shared`, a Neutron public surface already allowed
today (`NeutronWorkspace` and the surfaces named in the Neutron
boundary test), and a feature module only when that module is a shell
entrypoint. After the second pull request the entrypoint list is the
registry's render map plus
`external-specialized-pack-doctor-integration.ts`. The test names those
files. It does not allow a prefix.

```javascript
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "desktop-feature-not-to-feature",
      severity: "error",
      comment:
        "Features do not import each other. foundation/ is one feature. Doctor may import the pack doctor-integration module.",
      from: { path: "^apps/desktop/src/features/([^/]+)/" },
      to: {
        path: "^apps/desktop/src/features/",
        pathNot: [
          "^apps/desktop/src/features/$1/",
          "^apps/desktop/src/features/external-specialized-pack/external-specialized-pack-doctor-integration\\.ts$",
        ],
      },
    },
    {
      name: "desktop-doctor-integration-only",
      severity: "error",
      comment:
        "The doctor-integration exception is one importer, not every feature.",
      from: {
        path: "^apps/desktop/src/features/",
        pathNot: "^apps/desktop/src/features/doctor/",
      },
      to: {
        path: "^apps/desktop/src/features/external-specialized-pack/external-specialized-pack-doctor-integration\\.ts$",
      },
    },
    {
      name: "desktop-feature-not-above",
      severity: "error",
      from: { path: "^apps/desktop/src/features/" },
      to: {
        path: "^apps/desktop/src/(app|neutron)/",
      },
    },
    {
      name: "desktop-shared-not-above",
      severity: "error",
      comment: "shared imports nothing above it.",
      from: {
        path: "^apps/desktop/src/shared/",
        pathNot:
          "^apps/desktop/src/shared/ipc/desktop-client-neutron-approve-apply\\.ts$",
      },
      to: { path: "^apps/desktop/src/(app|features|neutron)/" },
    },
    {
      name: "desktop-approve-apply-port-only",
      severity: "error",
      comment:
        "The approve-apply client may import only the Neutron recovery controller module.",
      from: {
        path: "^apps/desktop/src/shared/ipc/desktop-client-neutron-approve-apply\\.ts$",
      },
      to: {
        path: "^apps/desktop/src/(app|features|neutron)/",
        pathNot:
          "^apps/desktop/src/neutron/mutation/recovery/neutron-mutation-recovery-controller\\.ts$",
      },
    },
    {
      name: "desktop-no-platform-internals",
      severity: "error",
      from: { path: "^apps/desktop/src/" },
      to: {
        path: "^(node:fs|node:path|@intentloom/(application|core|daemon))",
      },
    },
  ],
  options: {
    tsPreCompilationDeps: true,
    doNotFollow: { path: "node_modules" },
  },
};
```

The doctor-integration rule is an existing edge, preserved. Today the
importer is `views/DoctorView.tsx`. After the second pull request the
importer is `features/doctor/ui/DoctorView.tsx`. Widening that
exception, or deleting the integration module and calling the pack
internals, fails DSL-AC-03.

Feature modules may import `shared/ipc`, `shared/ui`, and
`@intentloom/protocol`. Neutron keeps the dependency direction in
`REACT_BEST_PRACTICES.md` section 5, with `shared/ipc` and `shared/ui`
in the place of the current root client modules and `design/`.

A sequence diagram for a successful or failed user operation would
repeat the current shell path. The move does not add a success path or
a failure path. The diagram in section 3 is the constraint that
matters.

## 6. Styles

Tokens, font faces, and `shared/ui/styles.css` stay in `shared/ui`.
That file remains the first stylesheet `main.tsx` imports.

Application rules move beside the component or the feature that uses
the class:

- A ruleset whose class appears in one component moves to a CSS file
  next to that component, imported by that component.
- A ruleset whose classes appear only inside one feature moves to a CSS
  file under that feature's `ui/` directory.
- A ruleset used by more than one shell component stays in one CSS file
  next to the shell module that already owns the visual, and the other
  shell module keeps the class name. The implementation does not copy
  the ruleset.
- `:root`, the universal box-sizing rule, `body`, and `button` in the
  current `styles.css` move to `app/shell/app-base.css`, imported from
  `main.tsx` after `shared/ui/styles.css`. The Inter stack and the
  hardcoded `:root` colors move with that file unchanged.

The first pull request moves the rules that belong to modules it moves,
including the command-palette banners at lines 1726 and 1758. The
second pull request moves the remaining rules, including the settings
banner at line 1852, and deletes `styles.css`.

`REACT_BEST_PRACTICES.md` section 4 and ADR-0044 stay in force: indigo
is the action color, cyan is the intelligence color, icons come from
`glyphs.ts`, and fonts are the self-hosted faces. This move does not
retokenize a hardcoded color in `styles.css`.

## 7. Domain, data, lifecycle, and contracts

Desktop remains a presentation adapter. Business invariants stay in
application and protocol. This design adds no Aggregate, Entity,
Repository, Domain Service, or Value Object in the Desktop tree.
`DOMAIN_MODELING.md` applies by keeping that boundary, not by adding a
tactical pattern.

No new stored data. Theme persistence stays in `shell-theme-store.ts`
at its new path. The Tauri command names, the protocol request
builders, and the daemon session are unchanged. `DesktopBridgeError`,
abort handling, and the cancellation behavior in `desktop-client.ts`
move with the file and stay the same.

There is no new public contract, no version bump, and no compatibility
shim. Import paths inside the repo change. Published package exports do
not.

## 8. Alignment with the canonical documents

### `REACT_BEST_PRACTICES.md`

Sections 5 and 6 are the current boundary. This design keeps them and
asks the implementation pull requests to edit the paths:

- The shell files named in section 6 move under `app/shell`,
  `app/providers`, and `app/view-registry`. The section's rule stands:
  `App` wires controllers and renders the shell, the registry is a
  static typed map, and a missing view fails compilation.
- Feature folders stay product capabilities. `ui/`, `model/`, and `api/`
  are the only type directories, and only on a feature whose path is
  still within the depth limit. The sentence that forbids splitting a
  feature into `components/`, `hooks/`, and `services/` stays. Those
  names are not introduced.
- `views/` is removed by the second pull request. The "temporary home"
  paragraph and the permitted-root allowlist go with it.
- Neutron's subfeatures, the mutation shared modules, and the rule
  against a Neutron-root feature module stay.
- Section 4 token and zero-network rules stay. Section 7 test shape
  stays: jsdom unit tests under `tests/unit/desktop/`, structure tests
  under `tests/architecture/desktop/`.

### ADR-0044

The decision stands: a local design system, vendored glyphs, self-hosted
fonts, no runtime fetch, components as a library. The path in the
decision changes from `apps/desktop/src/design/` to
`apps/desktop/src/shared/ui/`. The first implementation pull request
updates that path in the ADR in the same change as the move, and
records that `layout`, `navigation`, `overlays`, `states`, and `status`
are present in the tree. It does not reopen the zero-network decision.
The follow-ups in the ADR (logo text outlines, `color-mix` fallbacks,
gradient identifiers) stay follow-ups.

### `NAMING_CONVENTIONS.md`

`apps/desktop/src/shared` is the one allowed `shared` directory, and
only once the Desktop layout defines it. This document is that
definition. On approval, the implementation updates the sentence that
says the layout does not define the directory today.

`lib` is a forbidden directory name with no exception. No verified
module is a cross-feature utility waiting for a bucket. The shell hooks
belong to `app/providers`. The client belongs to `shared/ipc`. The
design system belongs to `shared/ui`. Creating `shared/lib` would fail
`scripts/check-file-names.mjs`. The implementation does not add an
exception.

`components` and `views` are forbidden and are removed rather than
re-grandfathered. Directory depth stays at most three. Context prefixes
are not applied retroactively. React component files stay
`PascalCase.tsx`.

### `ARCHITECTURE.md`

The Desktop source layout section keeps the call chain: shell, feature
entrypoint, desktop client, Tauri, authenticated daemon, application
use cases. The first implementation pull request points that section at
`app/` and `shared/ipc` for the directory names. The chain itself does
not change.

## 9. Security, privacy, failure, performance

The trust boundary is unchanged. The webview still calls Tauri.
`shared/ipc` is the only Desktop directory that imports
`@tauri-apps/api/core`. Features do not gain a filesystem, daemon, or
application import. No capability file changes. No new network
destination is added. No log, telemetry, or stored secret is added.

Failure behavior moves with the modules. A bridge error still becomes
`DesktopBridgeError`. Abort still discards a late result. The window
and view error boundaries still catch render failures. Rollback of
either implementation pull request is a git revert. There is no data
migration.

The move does not change the render path, the bundle's dependency on
the design-system modules, or the daemon round trip. Performance work
is out of scope. The rejected alternative of one repository-wide move
is larger to review and has the same runtime cost, which is none.

## 10. Accessibility

The move does not change semantic elements, accessible names, focus
order, contrast, or hit targets. `ACCESSIBILITY.md` still requires an
assessment when the interface changes. The interface text and structure
do not change, so the assessment result is: no new barrier, and no
conformance claim.

The checks that protect that result are the existing jsdom tests that
render a moved component and run `axe`, plus DSL-AC-08. jsdom still
skips color contrast, as `REACT_BEST_PRACTICES.md` section 7 records.
Screen reader, text zoom, and a 200 percent reflow check are not
required for a path move. They remain the gap they already are for the
shell, and a later visual change picks them up under `ACCESSIBILITY.md`.

The skip-link rules move with the shell CSS and keep the same selectors.

## 11. Migration and tests

Two implementation pull requests, after this design is approved by name.
Each is behavior-preserving. Each updates the architecture tests, the
file-name exception list, and the canon paragraphs whose paths changed,
in the same pull request as the move.

### First pull request: app and shared

Moves the root files whose target is `app/` or `shared/ipc`, the
existing `shell/` modules, the command palette, the four contribution
modules, and `design/` to `shared/ui` with `components/` flattened.
Extracts the CSS that belongs to those modules. Leaves the remaining
`styles.css` and the workspace views in place. Shrinks the `views/`
allowlist by the five files it removes. Removes the `design/components`
forbidden-directory exception.

Tests that prove it:

| Criterion            | Scenario                                                                                                                                                        | Evidence                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| DSL-AC-01            | The source root lists only `main.tsx`, `vite-env.d.ts`, and `styles.css`.                                                                                       | Architecture test walks `apps/desktop/src` one level deep.                             |
| DSL-AC-02, DSL-AC-04 | Import the forbidden edges and expect the boundary test to report them. The recovery-controller type import still passes.                                       | Updated `desktop-feature-boundaries.test.ts` and `desktop-neutron-boundaries.test.ts`. |
| DSL-AC-05            | Run the current `tests/unit/desktop/` suite.                                                                                                                    | `pnpm verify`. Assertions unchanged apart from import paths.                           |
| DSL-AC-06            | File-name check passes with a smaller exception list.                                                                                                           | `scripts/check-file-names.mjs` via `pnpm verify`.                                      |
| DSL-AC-07            | Neutron root files, subfeature directories, and the cross-import allowlist match the current test constants.                                                    | Existing Neutron boundary test, constants unchanged.                                   |
| DSL-AC-08, DSL-AC-09 | `main.tsx` import order is shared UI styles, then application styles. A search of `shared/ipc` finds the same Tauri command string literals as before the move. | Architecture test, string compare against the parent commit.                           |
| DSL-AC-10            | The diff does not touch `docs/designs/p1k-remaining-application-barrel/` or `packages/application`.                                                             | Pull request diff.                                                                     |

Shell error-boundary and theme tests stay the behavior lock for the
modules that moved out of `shell/`.

### Second pull request: features

Moves each remaining `views/` file to the feature path in section 4.
Moves the CSS that belongs to those features. Deletes `styles.css` and
`views/`. Removes the `views` forbidden-directory exception and the
`styles.css` loose-file exception. Adds `features/doctor` to the feature
roots and keeps the single doctor-integration edge.

Foundation and Neutron paths do not change. A feature that is only a
screen gets `ui/` and, when it has a helper module, `model/`. It does
not get an empty `api/`.

| Criterion | Scenario                                                                                                                                 | Evidence                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| DSL-AC-01 | The source root lists only `main.tsx` and `vite-env.d.ts`.                                                                               | Architecture test.                                                                                           |
| DSL-AC-03 | A feature importing a sibling feature fails. Doctor importing the integration module passes. Doctor importing any other pack file fails. | Boundary test.                                                                                               |
| DSL-AC-05 | Unit tests for Overview, Doctor, Diff, Timeline, Settings, Neutron, adoption, foundation, and the pack preview still pass.               | `tests/unit/desktop/`.                                                                                       |
| DSL-AC-06 | `views/` and `design/components/` are absent. Depth check passes.                                                                        | File-name check.                                                                                             |
| DSL-AC-07 | Neutron tree unchanged from the first pull request.                                                                                      | Neutron boundary test.                                                                                       |
| DSL-AC-08 | No `styles.css` remains. A component that used a moved class still receives it through the colocated stylesheet.                         | Unit render tests that already assert class or role, plus the import-order test from the first pull request. |

Both pull requests run `pnpm verify` before push. Characterization is
the existing suite. New tests are the architecture assertions above.
They are written in the implementation pull request, after approval,
and they fail on the pre-move tree for the layout assertions. Behavior
assertions are not inverted.

`CODE_QUALITY_STANDARDS.md` section 5: no snapshot is the only evidence.
No assertion is weakened to go green. Time, the filesystem, and the
daemon stay behind the existing test doubles. The gate is `pnpm verify`.

## 12. Plan, SWOT, RACI, and RAID

### Alternatives

1. **This layout.** Shell, providers, registry, and contributions under
   `app/`. Client under `shared/ipc`. Design system under `shared/ui`
   with the component groups flattened. Features gain `ui/` and `model/`
   where depth allows. Neutron and Foundation subfeatures stay.
2. **Shrink the root into the directories that already exist.** Move
   loose files into `shell/`, `features/`, `neutron/`, and `views/`
   without `app/`, `shared/`, or `ui/model/api`. This meets the
   eight-file root limit and avoids a canon edit. It leaves `views/` as
   a permanent bucket and leaves the client in a folder that is not
   `shared`.
3. **Wait for dependency-cruiser and a depth-limit change**, then nest
   Neutron under `features/` and add `ui/` under Foundation. That waits
   on a TypeScript upgrade this design does not need, and it spends the
   depth budget the Neutron tree already uses.

This design recommends alternative 1. Alternative 2 does not give the
import wall the brief asks for. Alternative 3 blocks the move on work
that is already deferred for a different reason.

### SWOT

- **Strength.** The import wall already exists in the architecture
  tests. The move gives those tests directories that match the words.
- **Weakness.** `styles.css` has no owner map. The implementation has
  to pair each class with a component. A shared class that is paired
  wrong follows the wrong component.
- **Opportunity.** The grandfathered root and the `views/` exception
  can shrink, which is the only legal direction for that list.
- **Threat.** A path-only review misses the doctor-integration edge or
  the recovery-controller import and "fixes" a cycle by merging
  features. The named exceptions in section 5 are the mitigation.

The recommendation stays alternative 1, with those two exceptions
written into the tests rather than cleaned away.

### RACI

| Deliverable                        | Responsible                                 | Accountable   | Consulted                                   | Informed             |
| ---------------------------------- | ------------------------------------------- | ------------- | ------------------------------------------- | -------------------- |
| This design                        | AI Coding Agent                             | Project Owner | Software Architect, via the canon documents | Independent Reviewer |
| First implementation pull request  | AI Coding Agent, after approval             | Project Owner | Frontend Engineer                           | Independent Reviewer |
| Second implementation pull request | AI Coding Agent, after the first has merged | Project Owner | Frontend Engineer                           | Independent Reviewer |

The Project Owner merges. One person may hold several roles. This
design does not name a person.

### Effort

T-shirt size: this design is S. Each implementation pull request is M
because the import updates and the CSS pairing touch many files and the
behavior must stay fixed. Calendar duration is not estimated here.
Technical risk is the CSS pairing and the two preserved import
exceptions. Business priority is below the active P1K.13 focus. This
design does not change that order.

### RAID

```text
Risk: A move drops the doctor-integration edge or the recovery-controller import, or copies a CSS ruleset so the cascade changes.
Cause: Path updates treated as mechanical, with the architecture allowlist widened or an assertion removed.
Potential impact: Features reach into each other, or a screen paints differently while tests that only check text still pass.
Likelihood: medium
Severity: medium, and high if an assertion is deleted to pass
Mitigation: DSL-AC-02, DSL-AC-03, DSL-AC-05, and DSL-AC-08. Do not widen an allowlist beyond section 5.
Contingency: Revert the implementation pull request.
Responsible: the agent who opens that pull request
Trigger: pnpm verify fails, or a test allowlist names a prefix instead of a file
Status: open until both implementation pull requests have merged
```

```text
Assumption: The Project Owner accepts app/contributions, the decision not to create shared/lib, and Neutron remaining at src/neutron.
Label: assumption
Status: open until the design is approved or sent back
```

```text
Dependency: Project Owner approval that names this document. Stable TypeScript 7.1 is not a dependency of these two pull requests.
Dependency: P1K.13 files stay out of both diffs.
Issue: none in the layout itself. The root over the eight-file limit is recorded debt, not a new defect.
```

Security, privacy, data-loss, cost, release, and vendor risks do not
change. The vendor question for dependency-cruiser stays the deferred
note in the stabilization plan. Accessibility risk is the cascade
risk above, bounded by the existing render tests.

## 13. What this pull request does not do

It adds this document and the Duty Watch handoff. It does not move a
source file, edit `REACT_BEST_PRACTICES.md`, edit ADR-0044, edit
`PROJECT_STATE.md`, or add a test. Implementation starts only when the
Project Owner approves this document by name, in a later pull request.
