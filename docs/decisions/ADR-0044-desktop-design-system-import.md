# ADR-0044: Desktop Design System Import

- **Status**: Accepted
- **Date**: 2026-07-30
- **Authors**: Intentloom Maintainers

## Context

`apps/desktop` shipped its v0.6 read-only surfaces with ad hoc styling: a single
`src/styles.css` holding hardcoded colours and an Inter font stack, with every
component styled inline at the point of use. There was no shared token layer, no
component vocabulary, and no way to keep the Desktop surfaces visually
consistent with each other as they grew.

A design system for Intentloom Desktop was authored separately in Claude Design
(project `ed22f0a4-9bf4-4200-8bf1-889f0f9979c1`, "Intentloom Design System"). It
supplies a token layer, a component library, vector logo masters, and written
guidelines. Its content model was derived from this repository: finding codes,
categories, readiness values, trust classes, evidence quality values, protocol
method names, profiles, and adapter names are the real values from
`packages/`, not invented placeholders.

Two properties of the authored system conflict directly with an Intentloom
invariant:

1. Its `Icon` component fetched every glyph from `https://unpkg.com` at runtime
   and applied it as a CSS mask.
2. Its font layer imported Geist and JetBrains Mono from Google Fonts.

Both violate the local-first boundary recorded in ADR-0008 and
`docs/security/THREAT_MODEL.md` ("zero telemetry, zero external network calls
during normal operations"). Both would also be blocked by the Desktop content
security policy, which is `default-src 'self'`. The failure mode is silent: the
CSP blocks the request and the glyph renders as an empty box, so the defect
would have surfaced as a cosmetic bug rather than as the policy violation it is.

## Decision

Import a scoped subset of the design system into `apps/desktop/src/shared/ui/`,
adapted so that the application still makes no external network calls.

### Scope

Six component groups are imported: `brand`, `code`, `core`, `data`, `evidence`,
and `forms` (26 components). Dependency analysis confirmed this subset is
self-contained: its only external module is `react`. The `layout`, `navigation`,
`overlays`, `states`, and `status` groups are deliberately **not** imported;
they will follow when a Desktop surface consumes them.

The full token layer is imported, because the components reference 79 custom
properties and render unstyled without it. The vector logo masters are imported
as static assets.

### Adaptations

1. **Icons are vendored, not fetched.** `scripts/desktop/generate-design-icons.mjs`
   extracts an explicit allowlist of 26 Lucide glyphs from the `lucide-static`
   devDependency and emits `src/shared/ui/icons/glyphs.ts`, which is committed. The
   `Icon` component renders inline SVG from that module. Lucide is ISC licensed;
   attribution is in `src/shared/ui/icons/LICENSE.md`.

   An unknown glyph name renders nothing rather than a placeholder, consistent
   with the honest-capability principle: the product does not show a synthetic
   value for something it does not have. Icons are decorative and the accessible
   name always lives on the control, so an absent glyph degrades the visual only.
   In development builds an unknown name logs a one-time console warning naming
   the script to re-run.

2. **Fonts are self-hosted.** Geist and JetBrains Mono are added as
   `@fontsource-variable` dependencies and bundled by Vite as local `woff2`
   assets. The token `--font-sans` and `--font-mono` stacks list the variable
   family names ahead of the static names the system was authored against.

3. **Components are TypeScript.** The source is JavaScript with sibling `.d.ts`
   files. Each component was converted to `.tsx` under the repository's strict
   compiler settings (`strict`, `noUncheckedIndexedAccess`,
   `exactOptionalPropertyTypes`, `NodeNext` resolution), with the `.d.ts`
   contracts becoming exported prop interfaces. Markup, inline styles, and the
   tone/status/trust constant maps are ports, not rewrites.

Three behavioural corrections were made during conversion, each because the
authored behaviour would misreport state to the user or leak:

- `CopyButton` entered its "Copied" state even when the clipboard write was
  unavailable or rejected. It now enters that state only after the write
  resolves. This matters beyond tidiness: telling a user something was copied
  when it was not is exactly the class of dishonest feedback the content rules
  forbid.
- `CopyButton` never cleared its reset timer, so it fired after unmount.
- Several form components called `useId()` on the right-hand side of `||`,
  making the hook call conditional. The call is now unconditional.

### Boundaries

The imported system is a library, not a migration. `App.tsx` is unchanged and
still renders its existing markup; `src/shared/ui/styles.css` is loaded before
the colocated stylesheets so application styles win. Adopting the components
into the Desktop surfaces is separate work, done surface by surface.

## Consequences

### Positive

- Desktop gains a token layer, a component vocabulary, and vector brand assets
  without weakening the local-first boundary.
- The offline guarantee is now stronger than before this change: the packaged
  application renders identically with no network at all, including its fonts.
- The glyph allowlist keeps the icon surface small and makes each addition a
  reviewed change rather than an arbitrary runtime URL.
- Prop contracts are enforced at compile time; `pnpm typecheck` covers the
  component library.

### Negative

- Three new dependencies in `@intentloom/desktop`: two font packages (runtime)
  and `lucide-static` (development only).
- `glyphs.ts` is generated and committed, so adding a glyph is a two-step change
  (edit the allowlist, re-run the script). This is the same trade-off the
  repository already accepts for generated adapter output.
- The imported library and the Claude Design source can drift. The design
  project remains the design source of truth; this repository is the source of
  truth for what ships.

### Neutral

- `format:check` now covers `.tsx` and `.css`, which it did not before. This
  closed a pre-existing gap rather than one introduced here.
- Unused components are tree-shaken, so importing the library did not change the
  shipped bundle until a surface consumes it.

## Follow-up

- The static lockup and stacked SVG masters (`logo-lockup*.svg`,
  `logo-stacked*.svg`) still contain live `<text>`, now set in
  `Geist, Inter, system-ui, sans-serif`. Inside the application this resolves to
  the self-hosted Geist, but a standalone file opened anywhere else falls back to
  whatever is installed. Outline the text before these are used where fixed
  metrics matter. The `Logo` and `Wordmark` components are unaffected: they draw
  the wordmark as live DOM text against the same self-hosted token stack.
- `Combobox` uses `backdrop-filter` and `TextInput` uses `color-mix(in oklab, ...)`,
  both without a fallback. On an engine lacking `color-mix` the focus ring
  disappears entirely, which is an accessibility regression rather than a
  cosmetic one. Both were imported as authored; add fallbacks before either
  component ships in a user-facing surface.
- The static masters carry hardcoded gradient identifiers, and each light/dark
  pair shares one: `logo-lockup.svg` and `logo-lockup-dark.svg` both define
  `lkg`, and `logo-stacked.svg` and `logo-stacked-dark.svg` both define `stg`.
  Inlining a light and a dark variant into the same document makes the second
  gradient lose to the first. This only affects the static files; the components
  derive their gradient identifier from `useId`. Namespace the identifiers if
  these files are ever inlined rather than referenced.

## Amendment, 2026-07-30: logo redraw

The mark was redrawn in the design project after the initial import and
re-imported here. The change is substantive, not cosmetic:

- Geometry is now authored on a 1024 grid (`viewBox="240 240 544 544"`) instead
  of the previous parametric 64-unit peanut rings.
- The weave is cut into the path data rather than produced with SVG masks. This
  removes the `ilmA`/`ilmB` mask identifiers that previously collided between
  `logo-mark.svg` and `logo-mark-mono.svg` when both were inlined into one
  document. Only the gradient still needs a unique identifier, and `LogoMark`
  derives that from `useId`.
- The brand gradient moved from four measured stops to six, running
  `#4A9AF9` to `#8250F0` in user space.
- `LogoMark` renders filled paths under a single `<g fill>` instead of stroked
  rings, so `tone="mono"` inherits `currentColor` through one attribute.

One deviation from the authored source was carried over from the conversion
rules already recorded above. `Logo` and `Wordmark` defaulted `version` to the
literal string `v0.6.0-beta.1`. A component that renders a hardcoded version as
though it were the running one displays a value that is not true, which is the
same defect corrected in `CopyButton`. The default is removed: the version
renders only when the caller supplies it, and `showVersion` alone renders
nothing.

## Update 2026-12-09

Paths moved by the Desktop source layout ([PR #698](https://github.com/vitala89/Intentloom/pull/698)).
