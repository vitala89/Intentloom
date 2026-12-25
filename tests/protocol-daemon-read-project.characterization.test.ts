import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DOCTOR_METHOD,
  INSPECT_METHOD,
  PROJECT_TIMELINE_METHOD,
  PROTOCOL_VERSION,
  TIMELINE_DEFAULT_LIMIT,
  TIMELINE_DEFAULT_MAX_OUTPUT_BYTES,
  TIMELINE_DEFAULT_TIMEOUT_MS,
  TIMELINE_MAX_LIMIT,
  TIMELINE_MAX_OUTPUT_BYTES,
  TIMELINE_MAX_TIMEOUT_MS,
  createDoctorRequest,
  createDoctorResponse,
  createInspectRequest,
  createInspectResponse,
  createProjectTimelineRequest,
  createProjectTimelineResponse,
  parseDaemonRequest,
  parseDoctorRequest,
  parseDoctorResponse,
  parseInspectResponse,
  parseProjectTimelineResponse,
  parseSerializedRequest,
  serializeRequest,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolRoot = "packages/protocol/src";
const projectPath = "packages/protocol/src/daemon-read/daemon-read-project.ts";
const timelinePath =
  "packages/protocol/src/daemon-read/daemon-read-project-timeline.ts";

const packageExports = {
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph-rpc.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
  "./neutron-graph-snapshot": "./src/neutron/graph/neutron-graph.ts",
  "./neutron-session-activity":
    "./src/neutron/session/neutron-session-activity.ts",
  "./neutron-graph-mutation":
    "./src/neutron/mutation/neutron-graph-mutation.ts",
  "./neutron-mutation-apply":
    "./src/neutron/mutation/apply/neutron-mutation-apply.ts",
  "./neutron-mutation-approval":
    "./src/neutron/mutation/approval/neutron-mutation-approval.ts",
  "./neutron-mutation-approval-intent":
    "./src/neutron/mutation/approval/neutron-mutation-approval-intent.ts",
  "./neutron-mutation-approve-apply-result":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-result.ts",
  "./neutron-mutation-approve-apply-rpc":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-rpc.ts",
  "./neutron-mutation-proposal-candidate":
    "./src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts",
  "./neutron-mutation-review-artifact":
    "./src/neutron/mutation/review/neutron-mutation-review-artifact.ts",
  "./neutron-mutation-review-view":
    "./src/neutron/mutation/review/neutron-mutation-review-view.ts",
  "./neutron-mutation-status-result":
    "./src/neutron/mutation/status/neutron-mutation-status-result.ts",
  "./neutron-mutation-status-rpc":
    "./src/neutron/mutation/status/neutron-mutation-status-rpc.ts",
  "./neutron-mutation-undo":
    "./src/neutron/mutation/undo/neutron-mutation-undo.ts",
  "./neutron-mutation-undo-execution":
    "./src/neutron/mutation/undo/neutron-mutation-undo-execution.ts",
  "./neutron-mutation-undo-request":
    "./src/neutron/mutation/undo/neutron-mutation-undo-request.ts",
  "./neutron-mutation-undo-result":
    "./src/neutron/mutation/undo/neutron-mutation-undo-result.ts",
  "./neutron-mutation-undo-snapshot":
    "./src/neutron/mutation/undo/neutron-mutation-undo-snapshot.ts",
  "./neutron-mutation-verification":
    "./src/neutron/mutation/verification/neutron-mutation-verification.ts",
  "./neutron-mutation-verification-retry-result":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-result.ts",
  "./neutron-mutation-verification-retry-rpc":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-rpc.ts",
  "./approved-apply": "./src/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const projectMetrics = { effectiveCodeLines: 164, physicalLines: 173 };
const timelineMetrics = { effectiveCodeLines: 202, physicalLines: 208 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const doctorFinding = {
  code: "metadata-missing",
  severity: "warning" as const,
  category: "config",
  path: ".aif/config.yaml",
  message: "configuration is missing",
};

const timelineEvent = {
  id: "e1",
  eventType: "commit" as const,
  timestamp: 1,
  commitId: "abc",
  parents: ["p"],
  changedPaths: ["a"],
  source: "local-git" as const,
  trust: "local-observed-unverified" as const,
};

describe("protocol daemon-read project contracts", () => {
  it("locks daemon-read project extraction structure, metrics, and public names", async () => {
    expect(TIMELINE_DEFAULT_LIMIT).toBe(50);
    expect(TIMELINE_MAX_LIMIT).toBe(500);
    expect(TIMELINE_DEFAULT_TIMEOUT_MS).toBe(5_000);
    expect(TIMELINE_MAX_TIMEOUT_MS).toBe(30_000);
    expect(TIMELINE_DEFAULT_MAX_OUTPUT_BYTES).toBe(512 * 1024);
    expect(TIMELINE_MAX_OUTPUT_BYTES).toBe(4 * 1024 * 1024);
    expect(DOCTOR_METHOD).toBe("intentloom.project.doctor.v1");
    expect(INSPECT_METHOD).toBe("intentloom.project.inspect.v1");
    expect(PROJECT_TIMELINE_METHOD).toBe("intentloom.project.timeline.v1");
    expect(PROTOCOL_VERSION).toBe(1);

    const source = readFileSync(indexPath, "utf8");
    const projectSource = readFileSync(projectPath, "utf8");
    const timelineSource = readFileSync(timelinePath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(projectSource, projectPath)).toMatchObject(
      projectMetrics,
    );
    expect(measureProductionSource(timelineSource, timelinePath)).toMatchObject(
      timelineMetrics,
    );
    expect(existsSync(projectPath)).toBe(true);
    expect(existsSync(timelinePath)).toBe(true);
    expect(projectSource).toContain("export function createDoctorRequest(");
    expect(projectSource).toContain("export function parseDoctorRequest(");
    expect(projectSource).toContain("export function parseInspectResponse(");
    expect(timelineSource).toContain(
      "export function createProjectTimelineRequest(",
    );
    expect(timelineSource).toContain(
      "export function parseProjectTimelineResponse(",
    );
    expect(projectSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(timelineSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(projectSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(timelineSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain("export function createDoctorRequest(");
    expect(source).not.toContain("export function parseDoctorRequest(");
    expect(source).not.toContain(
      "export function createProjectTimelineRequest(",
    );
    expect(source).toContain('from "./daemon-read/daemon-read-project.js"');
    expect(source).toContain(
      'from "./daemon-read/daemon-read-project-timeline.js"',
    );
    expect(source).toContain('from "./daemon-read/daemon-read-dispatch.js"');
    expect(source).not.toContain("export function parseDaemonRequest(");
    expect(source).not.toContain("export function serializeRequest(");
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./daemon-read-project");
    expect(packageJson.exports).not.toHaveProperty(
      "./daemon-read-project-timeline",
    );

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.createDoctorRequest).toBe("function");
    expect(typeof protocol.parseDoctorRequest).toBe("function");
    expect(typeof protocol.createInspectRequest).toBe("function");
    expect(typeof protocol.parseInspectResponse).toBe("function");
    expect(typeof protocol.createProjectTimelineRequest).toBe("function");
    expect(typeof protocol.parseProjectTimelineResponse).toBe("function");
  });

  it("records zero protocol SCCs and layer violations on the live tree", () => {
    const sources = loadTrackedSources();
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: false }),
    ).toEqual([]);
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: true }),
    ).toEqual([]);

    const report = collectDependencyReport(sources);
    expect(
      report.cycles.filter(
        (cycle: { root: string; files: string[] }) =>
          cycle.root === protocolRoot ||
          cycle.files.some((file) => file.includes("packages/protocol/")),
      ),
    ).toEqual([]);
    expect(
      report.layerViolations.filter((violation: string) =>
        violation.includes("protocol"),
      ),
    ).toEqual([]);
  }, 60_000);

  it("locks doctor request factories, parsers, and serialization", () => {
    const adapters = ["codex"];
    const request = createDoctorRequest("doctor-1", {
      root: "/project",
      profile: "generic",
      adapters,
    });
    expect(request).toEqual({
      jsonrpc: "2.0",
      id: "doctor-1",
      method: DOCTOR_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        root: "/project",
        profile: "generic",
        adapters: ["codex"],
      },
    });
    expect(request.params.adapters).not.toBe(adapters);
    expect(createDoctorRequest(2, { root: "/project" }).params).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      root: "/project",
    });
    expect(createDoctorRequest(3, { root: "" }).params.root).toBe("");

    const serialized = serializeRequest(request);
    expect(serialized).toBe(
      '{"jsonrpc":"2.0","id":"doctor-1","method":"intentloom.project.doctor.v1","params":{"protocolVersion":1,"root":"/project","profile":"generic","adapters":["codex"]}}',
    );
    expect(parseSerializedRequest(serialized)).toEqual(request);
    expect(parseDoctorRequest(request)).toEqual(request);
    expect(
      parseDoctorRequest({
        ...request,
        extra: true,
        params: { ...request.params, extra: true },
      }),
    ).toEqual(request);
    expect(parseDaemonRequest(request)).toEqual(request);
  });

  it("locks inspect request factories and dispatcher parsing", () => {
    const request = createInspectRequest("inspect-1", { root: "/project" });
    expect(request).toEqual({
      jsonrpc: "2.0",
      id: "inspect-1",
      method: INSPECT_METHOD,
      params: { protocolVersion: PROTOCOL_VERSION, root: "/project" },
    });
    expect(createInspectRequest(4, { root: "" }).params.root).toBe("");
    expect(serializeRequest(request)).toBe(
      '{"jsonrpc":"2.0","id":"inspect-1","method":"intentloom.project.inspect.v1","params":{"protocolVersion":1,"root":"/project"}}',
    );
    expect(parseSerializedRequest(serializeRequest(request))).toEqual(request);
    expect(parseDaemonRequest(request)).toEqual(request);
  });

  it("locks timeline request defaults, bounds, and dispatcher parsing", () => {
    const defaults = createProjectTimelineRequest("timeline-1", {
      root: "/project",
      caseId: "release:project",
    });
    expect(defaults).toEqual({
      jsonrpc: "2.0",
      id: "timeline-1",
      method: PROJECT_TIMELINE_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        root: "/project",
        caseId: "release:project",
        limit: TIMELINE_DEFAULT_LIMIT,
        timeoutMs: TIMELINE_DEFAULT_TIMEOUT_MS,
        maxOutputBytes: TIMELINE_DEFAULT_MAX_OUTPUT_BYTES,
      },
    });
    expect(
      createProjectTimelineRequest("timeline-edges", {
        root: "",
        caseId: "",
        limit: 1,
        timeoutMs: 100,
        maxOutputBytes: 4096,
      }).params,
    ).toMatchObject({
      root: "",
      caseId: "",
      limit: 1,
      timeoutMs: 100,
      maxOutputBytes: 4096,
    });
    expect(
      createProjectTimelineRequest("timeline-max", {
        root: "/project",
        caseId: "release:project",
        limit: TIMELINE_MAX_LIMIT,
        timeoutMs: TIMELINE_MAX_TIMEOUT_MS,
        maxOutputBytes: TIMELINE_MAX_OUTPUT_BYTES,
      }).params,
    ).toMatchObject({
      limit: 500,
      timeoutMs: 30_000,
      maxOutputBytes: 4_194_304,
    });

    const serialized = serializeRequest(defaults);
    expect(serialized).toBe(
      '{"jsonrpc":"2.0","id":"timeline-1","method":"intentloom.project.timeline.v1","params":{"protocolVersion":1,"root":"/project","caseId":"release:project","limit":50,"timeoutMs":5000,"maxOutputBytes":524288}}',
    );
    expect(parseSerializedRequest(serialized)).toEqual(defaults);
    expect(parseDaemonRequest(defaults)).toEqual(defaults);
  });

  it("locks doctor, inspect, and timeline response factories and parsers", () => {
    const findings = [doctorFinding];
    const diagnostics = ["configuration is missing"];
    const doctor = createDoctorResponse(1, {
      findings,
      diagnostics,
      exitCode: 0,
    });
    expect(doctor).toEqual({
      jsonrpc: "2.0",
      id: 1,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        findings: [doctorFinding],
        diagnostics: ["configuration is missing"],
        exitCode: 0,
      },
    });
    expect(doctor.result.findings).not.toBe(findings);
    expect(doctor.result.findings[0]).not.toBe(findings[0]);
    expect(doctor.result.diagnostics).not.toBe(diagnostics);
    expect(parseDoctorResponse(doctor).result).toEqual(doctor.result);
    expect(
      parseDoctorResponse(
        createDoctorResponse(2, {
          findings: [],
          diagnostics: [],
          exitCode: 3,
        }),
      ).result.exitCode,
    ).toBe(3);

    const inspect = createInspectResponse("inspect-1", {
      projectId: "project-local",
      root: "/canonical/project",
    });
    expect(inspect).toEqual({
      jsonrpc: "2.0",
      id: "inspect-1",
      result: {
        protocolVersion: PROTOCOL_VERSION,
        projectId: "project-local",
        root: "/canonical/project",
      },
    });
    expect(parseInspectResponse(inspect).result).toEqual(inspect.result);

    const parents = ["p"];
    const changedPaths = ["a"];
    const timeline = createProjectTimelineResponse("timeline-1", {
      operationVersion: 1,
      root: "/canonical/project",
      caseType: "release",
      caseId: "release:project",
      quality: "complete",
      events: [{ ...timelineEvent, parents, changedPaths }],
      findings: [],
      diagnostics: [],
    });
    expect(timeline.result.operationVersion).toBe(1);
    expect(timeline.result.caseType).toBe("release");
    expect(timeline.result.events[0]?.parents).not.toBe(parents);
    expect(timeline.result.events[0]?.changedPaths).not.toBe(changedPaths);
    expect(parseProjectTimelineResponse(timeline).result).toEqual(
      timeline.result,
    );
    expect(
      parseProjectTimelineResponse({
        ...timeline,
        result: {
          ...timeline.result,
          quality: "bounded",
          findings: ["evidence-bounded"],
        },
      }).result.quality,
    ).toBe("bounded");
    expect(
      parseProjectTimelineResponse({
        ...timeline,
        result: {
          ...timeline.result,
          quality: "unavailable",
          findings: ["evidence-unavailable"],
        },
      }).result.findings,
    ).toEqual(["evidence-unavailable"]);
  });
});
