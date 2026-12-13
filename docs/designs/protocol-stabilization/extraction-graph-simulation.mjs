/**
 * Planned extraction graph for protocol P2A (Revision 4 architecture).
 *
 * This file is a design model of intended edges after each B-slice prefix.
 * It is not source verification and must not be treated as a cycle checker.
 * After every Stage B, the implementation pull request verifies the real
 * tree with `cyclesForRoot` and `collectDependencyReport` from
 * `scripts/check-dependencies.mjs` (import-only and re-export-inclusive).
 *
 * Run the model only while reviewing the design:
 *   node docs/designs/protocol-stabilization/extraction-graph-simulation.mjs
 */
/** @type {{ id: string, files: string[], sliceDeps: string[] }} */
const SLICES = [
  { id: "B0", files: ["protocol-value/protocol-value.ts"], sliceDeps: [] },
  { id: "B1", files: ["lifecycle/lifecycle-contracts.ts"], sliceDeps: [] },
  {
    id: "B2",
    files: ["workflow-summary/workflow-summary-contracts.ts"],
    sliceDeps: ["B0"],
  },
  {
    id: "B3",
    files: ["workflow-summary/workflow-summary-transition.ts"],
    sliceDeps: ["B0", "B2"],
  },
  {
    id: "B4",
    files: ["workflow-summary/workflow-summary-reports.ts"],
    sliceDeps: ["B0", "B2"],
  },
  {
    id: "B5",
    files: ["engineering-conformance/engineering-conformance-report.ts"],
    sliceDeps: ["B0", "B2"],
  },
  {
    id: "B6",
    files: ["workspace-conversation/workspace-conversation-record.ts"],
    sliceDeps: ["B0"],
  },
  {
    id: "B7",
    files: ["security/security-finding.ts"],
    sliceDeps: ["B0", "B1"],
  },
  {
    id: "B8",
    files: ["security/security-adapter.ts"],
    sliceDeps: ["B0", "B7"],
  },
  {
    id: "B9",
    files: ["security/security-policy.ts"],
    sliceDeps: ["B0", "B7"],
  },
  {
    id: "B10",
    files: [
      "security/security-sandbox.ts",
      "security/security-continuous-audit.ts",
    ],
    sliceDeps: ["B0"],
  },
  {
    id: "B11",
    files: ["persistent-memory/persistent-memory-item.ts"],
    sliceDeps: ["B0", "B1"],
  },
  {
    id: "B12",
    files: ["agent-session/agent-session-item.ts"],
    sliceDeps: ["B0", "B1"],
  },
  {
    id: "B13",
    files: ["delegation/delegation-profile.ts"],
    sliceDeps: ["B0"],
  },
  {
    id: "B14",
    files: ["context-retrieval/context-retrieval.ts"],
    sliceDeps: ["B0", "B1"],
  },
  {
    id: "B15",
    files: [
      "task-checkpoint/task-checkpoint.ts",
      "semantic-ranking/semantic-ranking.ts",
    ],
    sliceDeps: ["B0"],
  },
  {
    id: "B16",
    files: ["skill/skill-proposal.ts", "skill/skill-evaluation.ts"],
    sliceDeps: ["B0", "B1"],
  },
  {
    id: "B17",
    files: ["task-summary/task-summary.ts", "skill/skill-catalog.ts"],
    sliceDeps: ["B0", "B1"],
  },
  {
    id: "B18",
    files: ["daemon-read/daemon-read-project.ts"],
    sliceDeps: ["B0"],
  },
  {
    id: "B19",
    files: [
      "daemon-read/daemon-read-info.ts",
      "daemon-read/daemon-read-quality.ts",
    ],
    sliceDeps: ["B0"],
  },
  {
    id: "B20",
    files: ["daemon-read/daemon-read-memory.ts"],
    sliceDeps: ["B0", "B10", "B11", "B16"],
  },
  {
    id: "B21",
    files: [
      "daemon-read/daemon-read-conformance.ts",
      "daemon-read/daemon-read-session.ts",
    ],
    sliceDeps: ["B0", "B3", "B4", "B5", "B12"],
  },
  {
    id: "B22",
    files: ["daemon-read/daemon-read-dispatch.ts"],
    sliceDeps: ["B0", "B18", "B19", "B20", "B21"],
  },
];

const ROOT_IMPORTS = [
  "jsonrpc.ts",
  "protocol-validation-error.ts",
  "workspace-daemon-request.ts",
  "approved-apply.ts",
];

/** Extra symbol-level edges inside a slice (consumer file → provider file). */
const INTRA_EDGES = [
  ["security/security-adapter.ts", "security/security-finding.ts"],
  ["security/security-policy.ts", "security/security-finding.ts"],
  ["skill/skill-catalog.ts", "lifecycle/lifecycle-contracts.ts"],
  ["task-summary/task-summary.ts", "lifecycle/lifecycle-contracts.ts"],
  [
    "daemon-read/daemon-read-memory.ts",
    "security/security-continuous-audit.ts",
  ],
  [
    "daemon-read/daemon-read-memory.ts",
    "persistent-memory/persistent-memory-item.ts",
  ],
  ["daemon-read/daemon-read-memory.ts", "skill/skill-evaluation.ts"],
  [
    "daemon-read/daemon-read-conformance.ts",
    "engineering-conformance/engineering-conformance-report.ts",
  ],
  [
    "daemon-read/daemon-read-conformance.ts",
    "workflow-summary/workflow-summary-reports.ts",
  ],
  [
    "daemon-read/daemon-read-conformance.ts",
    "workflow-summary/workflow-summary-transition.ts",
  ],
  ["daemon-read/daemon-read-session.ts", "agent-session/agent-session-item.ts"],
  ["daemon-read/daemon-read-session.ts", "approved-apply.ts"],
  ["daemon-read/daemon-read-dispatch.ts", "daemon-read/daemon-read-project.ts"],
  ["daemon-read/daemon-read-dispatch.ts", "daemon-read/daemon-read-info.ts"],
  ["daemon-read/daemon-read-dispatch.ts", "daemon-read/daemon-read-quality.ts"],
  ["daemon-read/daemon-read-dispatch.ts", "daemon-read/daemon-read-memory.ts"],
  [
    "daemon-read/daemon-read-dispatch.ts",
    "daemon-read/daemon-read-conformance.ts",
  ],
  ["daemon-read/daemon-read-dispatch.ts", "daemon-read/daemon-read-session.ts"],
  ["daemon-read/daemon-read-dispatch.ts", "workspace-daemon-request.ts"],
];

function filesThroughSlice(sliceId) {
  const idx = SLICES.findIndex((s) => s.id === sliceId);
  const out = new Set();
  for (let i = 0; i <= idx; i++) {
    for (const f of SLICES[i].files) out.add(f);
  }
  return out;
}

function buildEdges(activeExtracted) {
  /** @type {Map<string, Set<string>>} */
  const adj = new Map();
  const touch = (a, b) => {
    if (!adj.has(a)) adj.set(a, new Set());
    adj.get(a).add(b);
  };

  const index = "index.ts";
  const active = new Set([index, ...ROOT_IMPORTS, ...activeExtracted]);

  for (const f of activeExtracted) {
    if (f === "protocol-value/protocol-value.ts") continue;
    touch(index, f);
  }

  for (const f of activeExtracted) {
    const slice = SLICES.find((s) => s.files.includes(f));
    if (!slice) continue;
    touch(f, "protocol-validation-error.ts");
    if (slice.sliceDeps.includes("B0")) {
      touch(f, "protocol-value/protocol-value.ts");
    }
    for (const depSliceId of slice.sliceDeps) {
      if (depSliceId === "B0") continue;
      const depSlice = SLICES.find((s) => s.id === depSliceId);
      if (!depSlice) continue;
      for (const depFile of depSlice.files) {
        if (active.has(depFile)) touch(f, depFile);
      }
    }
  }

  for (const [from, to] of INTRA_EDGES) {
    if (active.has(from) && active.has(to)) touch(from, to);
  }

  if (active.has("daemon-read/daemon-read-dispatch.ts")) {
    touch("daemon-read/daemon-read-dispatch.ts", "jsonrpc.ts");
    for (const f of activeExtracted) {
      if (
        f.startsWith("daemon-read/") &&
        f !== "daemon-read/daemon-read-dispatch.ts"
      ) {
        touch("daemon-read/daemon-read-dispatch.ts", f);
      }
    }
  }

  touch(index, "workspace-daemon-request.ts");

  for (const node of active) {
    if (!adj.has(node)) adj.set(node, new Set());
  }

  for (const [from, tos] of adj) {
    for (const to of tos) {
      if (to === index) {
        throw new Error(`forbidden import to index.ts: ${from} -> ${to}`);
      }
      if (!active.has(to)) {
        throw new Error(`missing node ${to} referenced from ${from}`);
      }
    }
  }

  return { adj, active };
}

function stronglyConnectedComponents(adj) {
  const indices = new Map();
  const lowlink = new Map();
  const onStack = new Set();
  const stack = [];
  let index = 0;
  /** @type {string[][]} */
  const sccs = [];

  const nodes = [...adj.keys()].sort();

  function strongConnect(v) {
    indices.set(v, index);
    lowlink.set(v, index);
    index++;
    stack.push(v);
    onStack.add(v);

    for (const w of adj.get(v) ?? []) {
      if (!indices.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v), indices.get(w)));
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      /** @type {string[]} */
      const component = [];
      let w;
      do {
        w = stack.pop();
        onStack.delete(w);
        component.push(w);
      } while (w !== v);
      if (component.length > 1) sccs.push(component.sort());
    }
  }

  for (const v of nodes) {
    if (!indices.has(v)) strongConnect(v);
  }

  return sccs;
}

function main() {
  const results = [];
  for (const slice of SLICES) {
    const activeExtracted = filesThroughSlice(slice.id);
    const { adj, active } = buildEdges(activeExtracted);
    const sccs = stronglyConnectedComponents(adj);
    results.push({
      prefix: `B0–${slice.id}`,
      nodes: active.size,
      edges: [...adj.values()].reduce((n, s) => n + s.size, 0),
      sccs,
    });
  }

  const payload = { generated: new Date().toISOString(), results };
  console.log(JSON.stringify(payload, null, 2));
}

main();
