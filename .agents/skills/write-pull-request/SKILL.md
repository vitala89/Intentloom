---
name: write-pull-request
description: Draft, update, and self-review a concise English pull request title and description for the Intentloom repository. Use whenever preparing PR text, including when a tool generates it.
---

# Write a pull request

1. Read the [PR template](../../../.github/PULL_REQUEST_TEMPLATE.md) and
   [repository workflow](../../../docs/governance/AI_AGENT_WORKFLOW.md#9-commit-and-open-the-pull-request).
   Inspect the actual diff against the target base, the head SHA, and the
   validation records. Check issue, design, and approval links before using them.
2. Write the title, headings, and body in plain English. Translate relevant
   context from the conversation. Keep identifiers, paths, and commands intact.
   Link evidence that contains non-English output and summarize it in English.
   Use a short title that names the change.
3. Use **Summary** and **Validation**. In the summary, state what changed and
   why. Use one short paragraph or a few bullets. In validation, state what
   ran and the observed result. Give the relevant head SHA and environment
   when needed to distinguish results. Link a check run or evidence record
   that carries those details. Identify older runs as baseline evidence.
4. Add material context only. For a design PR, link the proposed design and
   state the decision requested. For implementation, link the approved design
   and approval when required. Include material compatibility, security,
   migration, rollback, accessibility, test gaps, or review guidance. Link
   the issue, plan, decision, risk record, or Duty Watch when it carries evidence
   needed for review. Keep full check logs, triage, and handoff details in their
   source records.
5. Before publication, read the final title and body as a reviewer. Remove
   repeated summaries, file-by-file inventories, generic claims, empty
   sections, placeholders, private conversation excerpts, and promotional
   footers. Retain the details a reviewer needs to make a decision. State
   material non-passing or unrun checks with the reason. Follow the repository's
   authorship and authorization rules.
6. After an authorized create or update, read the saved title and body back.
   Check for tool-inserted text and verify that the English wording and
   evidence still match the PR. Use the same preflight when a changed diff or
   head makes an existing description stale.

Return the English title and Markdown body. Publication authority comes
from the task and repository workflow.

References: [GitHub review guidance](https://docs.github.com/en/pull-requests/concepts/helping-others-review-your-changes)
and [Google engineering practices](https://google.github.io/eng-practices/review/developer/cl-descriptions.html).
