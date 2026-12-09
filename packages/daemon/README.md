# @intentloom/daemon

Runs the authenticated local IPC service and dispatches versioned requests to application operations.

- **Entry points.** `intentloomd` runs the built service. `@intentloom/daemon` exposes `startLocalDaemon` and local client functions such as `requestDaemonDoctor` to workspace callers.
- **Workspace dependencies.** Declares `@intentloom/application` and `@intentloom/protocol`. Source also imports `@intentloom/validator` through workspace source aliases.
- **Tests.** [`tests/`](../../tests/) in `daemon*.test.ts`, including `daemon-bin.test.ts`.
