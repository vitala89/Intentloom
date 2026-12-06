### P1D — pure path checks

[Packages stabilization index](README.md)

|                      |                                                                                                                                                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source               | `secretLikePath`, `inside`, and `projectRelativePaths`                                                                                                                                                               |
| Target               | `packages/application/src/project-path.ts`                                                                                                                                                                           |
| Moved responsibility | Path traversal rejection and secret-like path filtering                                                                                                                                                              |
| Edges                | `node:path` and the existing relative-path helper only                                                                                                                                                               |
| Exports              | Internal. `index.ts` imports them. Do not add new public names.                                                                                                                                                      |
| Tests                | `tests/project-inspection.test.ts` and the adoption/sync tests that already cover traversal and symlink roots                                                                                                        |
| Guards               | The check text and the thrown error string stay.                                                                                                                                                                     |
| SLOC                 | Under 40 lines moved.                                                                                                                                                                                                |
| Risk                 | Security-sensitive but pure. Do not "improve" the prefix check in the same PR.                                                                                                                                       |
| Implementation       | Merged as PR #560 (`7713318aa0390cad0ecb2e0313422ba0f66ae6bb`). The three functions stay internal. `index.ts` imports them and does not export them. The lexical containment check and `path traversal:` error stay. |
