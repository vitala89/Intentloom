### P1H — index groups that become leaves after P1C

[Packages stabilization index](README.md)

One group per PR, in this order: persistent memory, agent session, skill
catalog and proposals, security findings and SARIF import, security policy
and sandbox, continuous security audit, interactive workspace **read**
model. Each new file imports `host-file-system.ts` and protocol/validator.
If the extraction would still import `index.ts`, the slice is not ready;
move the callee first.

`applyWorkspaceProposal`, `applyProjectAdoption`, `adoptProject`,
`doctorProject`, and `synchronizeGeneratedFiles` are not in this list.
