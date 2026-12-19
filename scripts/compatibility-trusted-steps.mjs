/**
 * Mandatory Compatibility step evaluation.
 * Job-level Success is not evidence that every required step ran.
 */

const SYNTHETIC_STEP = /^(?:Set up job|Complete job|Post )/u;

export function parseJobMatrix(jobName) {
  const match = /^(.*) \/ Node (22|24)$/u.exec(jobName ?? "");
  if (!match) return null;
  return { os: match[1], node: match[2] };
}

export function stepApplies(ifExpr, matrix) {
  if (!ifExpr) return true;
  const normalized = String(ifExpr).replace(/\s+/gu, " ").trim();
  if (normalized === "matrix.os == 'ubuntu-latest' && matrix.node == 22") {
    return matrix?.os === "ubuntu-latest" && String(matrix?.node) === "22";
  }
  if (normalized === "matrix.os != 'ubuntu-latest' || matrix.node != 22") {
    return matrix?.os !== "ubuntu-latest" || String(matrix?.node) !== "22";
  }
  return null;
}

function observedContractSteps(steps) {
  if (!Array.isArray(steps)) return null;
  return steps.filter((step) => {
    const name = typeof step?.name === "string" ? step.name : "";
    return name.length > 0 && !SYNTHETIC_STEP.test(name);
  });
}

export function evaluateMandatorySteps({ job, contract }) {
  const errors = [];
  const jobName = job?.name ?? contract?.name ?? "unknown";
  if (!contract || !Array.isArray(contract.steps)) {
    return [`missing step contract for ${jobName}`];
  }
  const observed = observedContractSteps(job?.steps);
  if (!observed) {
    return [`required job steps are missing: ${jobName}`];
  }
  if (observed.length !== contract.steps.length) {
    errors.push(
      `required job step count mismatch: ${jobName} (expected ${contract.steps.length}, got ${observed.length})`,
    );
  }

  const matrix = parseJobMatrix(jobName);
  const limit = Math.min(observed.length, contract.steps.length);
  for (let index = 0; index < limit; index += 1) {
    const expected = contract.steps[index];
    const actual = observed[index];
    const applies = stepApplies(expected.if, matrix);
    if (applies === null) {
      errors.push(
        `required job has an unevaluable step condition: ${jobName} step ${index + 1}`,
      );
      continue;
    }
    const conclusion = actual?.conclusion ?? null;
    if (!applies) {
      if (conclusion !== "skipped") {
        errors.push(
          `conditional step was not skipped as contracted: ${jobName} step ${index + 1}`,
        );
      }
      continue;
    }
    if (actual?.status && actual.status !== "completed") {
      errors.push(
        `mandatory step not completed: ${jobName} step ${index + 1}`,
      );
    }
    if (conclusion === "skipped") {
      errors.push(
        `mandatory step was unexpectedly skipped: ${jobName} step ${index + 1}`,
      );
    } else if (conclusion !== "success") {
      errors.push(
        `mandatory step did not succeed: ${jobName} step ${index + 1} (conclusion=${conclusion})`,
      );
    }
  }

  if (Array.isArray(job?.labels) && contract.runsOn) {
    if (!job.labels.includes(contract.runsOn)) {
      errors.push(`required job runner label mismatch: ${jobName}`);
    }
  }

  return errors;
}
