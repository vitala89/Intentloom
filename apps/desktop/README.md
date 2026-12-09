# Intentloom Desktop

Desktop is Intentloom's local graphical client. Its current screens are first
sketches for exercising workflows such as project inspection and review.
The final UI, UX, and design system are still pending. Neutron Approve and
Apply goes through the native host after explicit approval.
See [Project State](../../PROJECT_STATE.md#project-stage).

## Prerequisites

Install Node.js 22 or newer and the pnpm version pinned in the root
`package.json`. For native development and packaging, install stable Rust
and the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/)
for your OS.

| OS      | Native requirements                                                                                                                                                  |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| macOS   | Xcode Command Line Tools (`xcode-select --install`).                                                                                                                 |
| Windows | Microsoft C++ Build Tools with **Desktop development with C++**, the MSVC Rust toolchain, and Microsoft Edge WebView2 Runtime.                                       |
| Linux   | A C/C++ toolchain and WebKitGTK 4.1 development libraries. On Debian or Ubuntu, use the package list in [Desktop Rust CI](../../.github/workflows/desktop-rust.yml). |

## Develop

From the repository root, run `pnpm install`. Then run
`pnpm --dir apps/desktop dev` (or `pnpm dev` inside `apps/desktop`) for the
Vite renderer at `http://127.0.0.1:1420`.

For the native window and local daemon connection, run these from the root:

```sh
pnpm build
pnpm --filter @intentloom/desktop tauri dev
```

The native host starts the renderer and can launch the built daemon from
`packages/daemon/dist/intentloomd.cjs` with Node.js in development.

## Build the sidecar and package

To build and probe a self-contained Node.js Single Executable Application
(SEA) sidecar without bundling the app, run from the root:

```sh
pnpm build
node scripts/desktop/sea-feasibility.mjs
```

The script prints the executable path and daemon probe results. It uses
`POSTJECT_API` or `POSTJECT_BIN` if configured and otherwise fetches an
integrity-checked `postject` tarball.

Run `pnpm desktop:package` from the root to rebuild and probe the daemon,
stage the verified sidecar as a Tauri resource, and bundle the app. It
defaults to an `.app` on macOS and a `.deb` on Linux. On Windows, set
`INTENTLOOM_DESKTOP_BUNDLES` to a supported bundle type such as `nsis`.
Bundles go under `src-tauri/target/release/bundle/` within this app unless
`INTENTLOOM_TAURI_TARGET_DIR` overrides the target directory.

## Tests

Run `pnpm test --project desktop` from the repository root for renderer tests
in [`tests/unit/desktop/`](../../tests/unit/desktop/).
Run `pnpm test tests/desktop` for the root-level Desktop and cross-surface
suites, including packaging checks. Run
`cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml` for native host
tests.

## Layout and entry points

- `src/main.tsx` starts the renderer. `src/app/` composes the shell.
- `src/features/` contains feature UI. `src/neutron/` contains the Neutron
  feature and its subfeatures.
- `src/shared/ipc/` contains the typed Desktop client. `src/shared/ui/`
  contains shared UI and assets.
- `src-tauri/` contains the Rust host, capabilities, and bundling config.

The renderer's only workspace dependency is `@intentloom/protocol`.
See the [Desktop source layout design](../../docs/designs/desktop-source-layout/SYSTEM_DESIGN.md).

## Security

- **Capabilities.** The main window receives Tauri core defaults and permission to open a native dialog.
- **CSP.** The webview defaults to same-origin resources and scripts, with explicit exceptions for data images and inline styles.
- **Daemon allowlist.** The host forwards explicitly permitted methods over authenticated local IPC and requires explicit approval for Neutron Approve and Apply.
