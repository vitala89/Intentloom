# @intentloom/application

Owns shared project operations, including initialization, adoption, sync, doctor, and transactional writes.

- **Entry points.** `@intentloom/application` exposes project operations such as `initProject`, `adoptProject`, `syncProject`, and `doctorProject`. The [manifest](package.json) lists the supported subpaths for model adapters, Neutron, engineering assessments, and engineering quality.
- **Workspace dependencies.** `@intentloom/adapters`, `@intentloom/core`, `@intentloom/evidence-analysis`, `@intentloom/evidence-checker`, `@intentloom/evidence-git`, `@intentloom/protocol`, and `@intentloom/validator`. The external runtime dependency is `yaml`.
- **Tests.** [`tests/`](../../tests/) in `application-*.test.ts` and operation suites such as `neutron-*.test.ts`.
