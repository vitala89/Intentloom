## 11. Ordered slices

[Packages stabilization index](README.md)

Every slice: expected behavior change is none. Rollback is `git revert` of
that slice. The root barrel must still export the same names. The new module
must not import `index.ts`. Neutron files are not in any slice below.

Merge prerequisite for P1B and every later slice: maintainer acceptance of
this plan, or an explicit instruction to start that slice. This PR does not
implement them.

### What is intentionally not a single PR

Moving all 153 root files at once. Mixing any slice above with a product
change. Editing Neutron. Starting U4 or U5. Tightening grandfathered
baselines inside a move PR.
