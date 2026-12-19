/**
 * Trusted Compatibility command and configuration contract.
 * Display names are ignored. A preserved job or step name with a no-op
 * command is not evidence that verification ran.
 */

import { parse } from "yaml";
import { REQUIRED_COMPATIBILITY_JOBS } from "./compatibility-verification-policy.mjs";

export const COMPATIBILITY_WORKFLOW_PATH =
  ".github/workflows/compatibility.yml";

export const VERIFICATION_SCRIPT_NAMES = Object.freeze([
  "typecheck",
  "lint",
  "deps:check",
  "format:check",
  "build",
  "test",
  "test:coverage",
]);

export const VERIFICATION_CONFIG_PATHS = Object.freeze([
  "pnpm-lock.yaml",
  "vitest.config.ts",
  "scripts/vitest-projects.mjs",
  "scripts/workspace-source-aliases.mjs",
  "scripts/coverage-thresholds.json",
]);

const REQUIRED_INSTALL_RUN = "pnpm install --frozen-lockfile";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : null;
}

function normalizeText(value) {
  return typeof value === "string" ? value.replace(/\s+/gu, " ").trim() : "";
}

function canonicalValue(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return normalizeText(value);
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return JSON.stringify(value.map((item) => canonicalValue(item)));
  }
  if (typeof value === "object") {
    const sorted = {};
    for (const key of Object.keys(value).sort()) {
      sorted[key] = canonicalValue(value[key]);
    }
    return JSON.stringify(sorted);
  }
  return String(value);
}

function stepContract(step) {
  const object = asObject(step) ?? {};
  return {
    name: normalizeText(object.name),
    uses: normalizeText(object.uses),
    run: normalizeText(object.run),
    if: normalizeText(object.if),
    with: canonicalValue(object.with),
    env: canonicalValue(object.env),
    continueOnError: object["continue-on-error"] === true,
    timeoutMinutes:
      object["timeout-minutes"] === undefined
        ? ""
        : String(object["timeout-minutes"]),
    workingDirectory: normalizeText(object["working-directory"]),
    shell: normalizeText(object.shell),
  };
}

function matrixForExpandedName(name) {
  const match = /^(.*) \/ Node (22|24)$/u.exec(name);
  if (!match) return null;
  return { os: match[1], node: match[2] };
}

function resolveRunsOn(runsOn, matrix) {
  const value = normalizeText(runsOn);
  if (value === "${{ matrix.os }}" && matrix?.os) return matrix.os;
  return value;
}

function expandJobNames(jobId, job) {
  const object = asObject(job) ?? {};
  const matrix = asObject(object.strategy)?.matrix;
  const osList = Array.isArray(matrix?.os) ? matrix.os : null;
  const nodeList = Array.isArray(matrix?.node) ? matrix.node : null;
  if (osList && nodeList) {
    const names = [];
    for (const os of osList) {
      for (const node of nodeList) {
        names.push(`${os} / Node ${node}`);
      }
    }
    return names;
  }
  if (typeof object.name === "string" && object.name.length > 0) {
    return [object.name];
  }
  return [jobId];
}

/**
 * Extract the required Compatibility job command contract from workflow YAML.
 */
export function extractWorkflowCommandContract(workflowYaml) {
  if (typeof workflowYaml !== "string" || workflowYaml.trim().length === 0) {
    return { ok: false, errors: ["Compatibility workflow YAML is missing"] };
  }

  let document;
  try {
    document = parse(workflowYaml);
  } catch (error) {
    return {
      ok: false,
      errors: [
        `Compatibility workflow YAML is unreadable: ${
          error instanceof Error ? error.message : String(error)
        }`,
      ],
    };
  }

  const jobs = asObject(document?.jobs);
  if (!jobs) {
    return { ok: false, errors: ["Compatibility workflow jobs are missing"] };
  }

  const byName = new Map();
  const errors = [];
  for (const [jobId, job] of Object.entries(jobs)) {
    const names = expandJobNames(jobId, job);
    const steps = Array.isArray(job?.steps) ? job.steps.map(stepContract) : [];
    for (const name of names) {
      if (!REQUIRED_COMPATIBILITY_JOBS.includes(name)) continue;
      if (byName.has(name)) {
        errors.push(`duplicate required Compatibility job contract: ${name}`);
        continue;
      }
      const matrix = matrixForExpandedName(name);
      byName.set(name, {
        name,
        needs: canonicalValue(job?.needs),
        runsOn: resolveRunsOn(job?.["runs-on"], matrix),
        timeoutMinutes:
          job?.["timeout-minutes"] === undefined
            ? ""
            : String(job["timeout-minutes"]),
        continueOnError: job?.["continue-on-error"] === true,
        env: canonicalValue(job?.env),
        permissions: canonicalValue(job?.permissions),
        strategy: canonicalValue({
          failFast: job?.strategy?.["fail-fast"] ?? null,
          matrix: job?.strategy?.matrix ?? null,
        }),
        steps,
      });
    }
  }

  for (const required of REQUIRED_COMPATIBILITY_JOBS) {
    if (!byName.has(required)) {
      errors.push(`required Compatibility job contract missing: ${required}`);
    }
  }

  return { ok: errors.length === 0, errors, byName };
}

export function extractVerificationScripts(packageJsonText) {
  if (typeof packageJsonText !== "string" || packageJsonText.trim() === "") {
    return { ok: false, errors: ["package.json is missing"], scripts: {} };
  }
  let parsed;
  try {
    parsed = JSON.parse(packageJsonText);
  } catch {
    return { ok: false, errors: ["package.json is unreadable"], scripts: {} };
  }
  const scripts = asObject(parsed?.scripts) ?? {};
  const selected = {};
  const errors = [];
  for (const name of VERIFICATION_SCRIPT_NAMES) {
    if (typeof scripts[name] !== "string" || scripts[name].trim() === "") {
      errors.push(`package.json script is missing: ${name}`);
      continue;
    }
    selected[name] = scripts[name];
  }
  return { ok: errors.length === 0, errors, scripts: selected };
}

function compareSteps(expected, actual, jobName) {
  const errors = [];
  if (expected.length !== actual.length) {
    errors.push(
      `workflow step count mismatch for ${jobName}: expected ${expected.length}, got ${actual.length}`,
    );
  }
  const limit = Math.max(expected.length, actual.length);
  for (let index = 0; index < limit; index += 1) {
    const left = expected[index];
    const right = actual[index];
    if (!left || !right) continue;
    if (
      left.uses !== right.uses ||
      left.run !== right.run ||
      left.if !== right.if ||
      left.with !== right.with ||
      left.env !== right.env ||
      left.continueOnError !== right.continueOnError ||
      left.timeoutMinutes !== right.timeoutMinutes ||
      left.workingDirectory !== right.workingDirectory ||
      left.shell !== right.shell
    ) {
      errors.push(`workflow command mismatch for ${jobName} step ${index + 1}`);
    }
  }
  return errors;
}

function hasFrozenInstall(steps) {
  return steps.some((step) => step.run === REQUIRED_INSTALL_RUN);
}

/**
 * Compare the tested-commit workflow and verification config with the
 * default-branch contract. Unreadable blobs fail closed.
 */
export function compareCommandAndConfigurationContract({
  trustedWorkflowYaml,
  testedWorkflowYaml,
  trustedPackageJson,
  testedPackageJson,
  trustedConfigFiles,
  testedConfigFiles,
}) {
  const errors = [];
  const trustedJobs = extractWorkflowCommandContract(trustedWorkflowYaml);
  const testedJobs = extractWorkflowCommandContract(testedWorkflowYaml);
  if (!trustedJobs.ok) errors.push(...trustedJobs.errors.map((e) => `trusted ${e}`));
  if (!testedJobs.ok) errors.push(...testedJobs.errors);

  if (trustedJobs.ok && testedJobs.ok) {
    for (const name of REQUIRED_COMPATIBILITY_JOBS) {
      const expected = trustedJobs.byName.get(name);
      const actual = testedJobs.byName.get(name);
      if (!expected || !actual) continue;
      if (!hasFrozenInstall(actual.steps)) {
        errors.push(`required job is missing frozen-lockfile install: ${name}`);
      }
      if (expected.runsOn !== actual.runsOn) {
        errors.push(`runner configuration mismatch: ${name}`);
      }
      if (expected.timeoutMinutes !== actual.timeoutMinutes) {
        errors.push(`job timeout mismatch: ${name}`);
      }
      if (expected.continueOnError !== actual.continueOnError) {
        errors.push(`job continue-on-error mismatch: ${name}`);
      }
      if (expected.needs !== actual.needs) {
        errors.push(`job needs mismatch: ${name}`);
      }
      if (expected.env !== actual.env) {
        errors.push(`job environment mismatch: ${name}`);
      }
      if (expected.permissions !== actual.permissions) {
        errors.push(`job permissions mismatch: ${name}`);
      }
      if (expected.strategy !== actual.strategy) {
        errors.push(`job strategy mismatch: ${name}`);
      }
      errors.push(...compareSteps(expected.steps, actual.steps, name));
    }
  }

  const trustedScripts = extractVerificationScripts(trustedPackageJson);
  const testedScripts = extractVerificationScripts(testedPackageJson);
  if (!trustedScripts.ok) {
    errors.push(...trustedScripts.errors.map((e) => `trusted ${e}`));
  }
  if (!testedScripts.ok) errors.push(...testedScripts.errors);
  if (trustedScripts.ok && testedScripts.ok) {
    for (const name of VERIFICATION_SCRIPT_NAMES) {
      if (trustedScripts.scripts[name] !== testedScripts.scripts[name]) {
        errors.push(`verification script mismatch: ${name}`);
      }
    }
  }

  for (const path of VERIFICATION_CONFIG_PATHS) {
    const trusted = trustedConfigFiles?.[path];
    const tested = testedConfigFiles?.[path];
    if (typeof trusted !== "string" || trusted.length === 0) {
      errors.push(`trusted verification config is unreadable: ${path}`);
    }
    if (typeof tested !== "string" || tested.length === 0) {
      errors.push(`tested verification config is unreadable: ${path}`);
    } else if (typeof trusted === "string" && trusted !== tested) {
      errors.push(`verification config mismatch: ${path}`);
    }
  }

  return { ok: errors.length === 0, errors };
}
