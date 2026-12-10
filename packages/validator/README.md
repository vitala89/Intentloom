# @intentloom/validator

Checks configuration and schemas, drift, unsafe paths, collisions, and unsupported adapter mappings.

- **Entry points.** `@intentloom/validator` exposes the root validation API. The [manifest](package.json) lists the domain-specific validation subpaths.
- **Workspace dependencies.** `@intentloom/core` and `@intentloom/protocol`. External runtime dependencies are `ajv` and `yaml`.
- **Tests.** [`validator.test.ts`](../../tests/validator.test.ts), [`validator-neutron.topology.test.ts`](../../tests/validator-neutron.topology.test.ts), and contract suites in [`tests/`](../../tests/).
