import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchLiveProviderEvidence } from "../packages/evidence-provider/src/index.js";
import { runEvidenceCommand } from "../packages/cli/src/commands/evidence/evidence-command.js";

const credentialEnvNames = [
  "GITHUB_TOKEN",
  "GH_TOKEN",
  "GITLAB_TOKEN",
  "GL_TOKEN",
] as const;

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runEvidenceCommand(args, {
    stdout: (message) => stdout.push(message),
    stderr: (message) => stderr.push(message),
  });
  return {
    exitCode,
    stdout: stdout.join("\n"),
    stderr: stderr.join("\n"),
  };
}

function createFetch() {
  return vi.fn(async (input: string | URL, init?: RequestInit) => {
    const pathname = new URL(input).pathname;
    const body = pathname.endsWith("/actions/runs")
      ? {
          workflow_runs: [
            {
              id: 7,
              status: "completed",
              created_at: "2026-08-01T00:00:00Z",
            },
          ],
        }
      : pathname.endsWith("/pulls") || pathname.endsWith("/merge_requests")
        ? [{ id: 8, state: "open", created_at: "2026-08-01T01:00:00Z" }]
        : [];
    void init;
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  });
}

describe("evidence fetch characterization", () => {
  const originalEnv = Object.fromEntries(
    credentialEnvNames.map((name) => [name, process.env[name]]),
  );

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    for (const name of credentialEnvNames) {
      const value = originalEnv[name];
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });

  it("matches mocked live JSON and omits unused fetch flags", async () => {
    for (const name of credentialEnvNames) delete process.env[name];
    const fetchFn = createFetch();
    vi.stubGlobal("fetch", fetchFn);
    const json = await invoke([
      "evidence",
      "fetch",
      "--provider",
      "github",
      "--project-key",
      "org/repo",
      "--file",
      "/missing/unused.json",
      "--case-id",
      "unused-case",
      "--json",
    ]);
    const direct = await fetchLiveProviderEvidence({
      provider: "github",
      projectKey: "org/repo",
      fetchFn: createFetch(),
    });
    expect(json.exitCode).toBe(0);
    expect(json.stderr).toBe("");
    expect(JSON.parse(json.stdout)).toEqual(direct);
    expect(json.stdout).toBe(JSON.stringify(direct, null, 2));
    expect(direct).toMatchObject({
      source: "provider-live",
      trust: "provider-supplied-unverified",
      status: "available",
    });
    expect(fetchFn).toHaveBeenCalled();
  });

  it("sends an explicit token and never prints it", async () => {
    for (const name of credentialEnvNames) delete process.env[name];
    const fetchFn = createFetch();
    vi.stubGlobal("fetch", fetchFn);
    const token = "super-secret-evidence-token";
    const json = await invoke([
      "evidence",
      "fetch",
      "--provider",
      "github",
      "--project-key",
      "org/repo",
      "--token",
      token,
      "--json",
    ]);
    expect(json.exitCode).toBe(0);
    expect(json.stdout).not.toContain(token);
    expect(json.stderr).not.toContain(token);
    const authorization = fetchFn.mock.calls.map((call) => {
      const headers = call[1]?.headers as Record<string, string> | undefined;
      return headers?.Authorization;
    });
    expect(authorization.some((value) => value === `Bearer ${token}`)).toBe(
      true,
    );

    const gitlabFetch = createFetch();
    vi.stubGlobal("fetch", gitlabFetch);
    const gitlab = await invoke([
      "evidence",
      "fetch",
      "--provider",
      "gitlab",
      "--project-key",
      "group/project",
      "--token",
      token,
      "--json",
    ]);
    expect(gitlab.stdout).not.toContain(token);
    const privateTokens = gitlabFetch.mock.calls.map((call) => {
      const headers = call[1]?.headers as Record<string, string> | undefined;
      return headers?.["PRIVATE-TOKEN"];
    });
    expect(privateTokens.some((value) => value === token)).toBe(true);
  });

  it("uses environment credentials when --token is omitted or empty", async () => {
    for (const name of credentialEnvNames) delete process.env[name];
    process.env.GITHUB_TOKEN = "environment-secret-token";
    const fetchFn = createFetch();
    vi.stubGlobal("fetch", fetchFn);
    const omitted = await invoke([
      "evidence",
      "fetch",
      "--provider",
      "github",
      "--project-key",
      "org/repo",
      "--json",
    ]);
    expect(omitted.stdout).not.toContain("environment-secret-token");
    expect(
      fetchFn.mock.calls.some((call) => {
        const headers = call[1]?.headers as Record<string, string> | undefined;
        return headers?.Authorization === "Bearer environment-secret-token";
      }),
    ).toBe(true);

    const emptyTokenFetch = createFetch();
    vi.stubGlobal("fetch", emptyTokenFetch);
    const empty = await invoke([
      "evidence",
      "fetch",
      "--provider",
      "github",
      "--project-key",
      "org/repo",
      "--token",
      "",
      "--json",
    ]);
    expect(empty.stdout).not.toContain("environment-secret-token");
    expect(
      emptyTokenFetch.mock.calls.some((call) => {
        const headers = call[1]?.headers as Record<string, string> | undefined;
        return headers?.Authorization === "Bearer environment-secret-token";
      }),
    ).toBe(true);
  });

  it("returns exit 3 for an invalid live project key without printing secrets", async () => {
    for (const name of credentialEnvNames) delete process.env[name];
    const fetchFn = createFetch();
    vi.stubGlobal("fetch", fetchFn);
    const result = await invoke([
      "evidence",
      "fetch",
      "--provider",
      "github",
      "--project-key",
      "bad",
      "--json",
    ]);
    expect(result.exitCode).toBe(3);
    expect(JSON.parse(result.stdout)).toMatchObject({
      source: "provider-live",
      trust: "provider-supplied-unverified",
      status: "invalid",
      diagnostics: ["invalid-project-key-format"],
    });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("prints human fetch output from the provider formatter", async () => {
    for (const name of credentialEnvNames) delete process.env[name];
    vi.stubGlobal("fetch", createFetch());
    const result = await invoke([
      "evidence",
      "fetch",
      "--provider",
      "github",
      "--project-key",
      "org/repo",
    ]);
    const parsed = await fetchLiveProviderEvidence({
      provider: "github",
      projectKey: "org/repo",
      fetchFn: createFetch(),
    });
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toBe(
      [
        "Provider: github",
        "Project: org/repo",
        `Status: ${parsed.status}`,
        `Events: ${parsed.events.length}`,
        ...(parsed.diagnostics.length > 0
          ? [`Diagnostics: ${parsed.diagnostics.join(", ")}`]
          : []),
      ].join("\n"),
    );
  });
});
