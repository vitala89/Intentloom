/**
 * Fail-closed GitHub Actions pagination for trusted Compatibility evaluation.
 */

const DEFAULT_PER_PAGE = 100;
const MAX_PAGES = 50;

export function jobsPageUrl({ apiUrl, repository, runId, page, perPage }) {
  const base = String(apiUrl ?? "https://api.github.com").replace(/\/$/u, "");
  const params = new URLSearchParams({
    per_page: String(perPage ?? DEFAULT_PER_PAGE),
    page: String(page),
    filter: "latest",
  });
  return `${base}/repos/${repository}/actions/runs/${runId}/jobs?${params}`;
}

/**
 * Fetch every latest job for a workflow run. Incomplete pages fail closed.
 */
export async function fetchAllWorkflowJobs({
  fetchImpl = fetch,
  apiUrl,
  repository,
  runId,
  token,
  perPage = DEFAULT_PER_PAGE,
}) {
  if (!repository || !runId || !token) {
    throw new Error("repository, run id, and token are required to list jobs");
  }

  const jobs = [];
  let page = 1;
  let totalCount = null;

  while (page <= MAX_PAGES) {
    const response = await fetchImpl(
      jobsPageUrl({ apiUrl, repository, runId, page, perPage }),
      {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
      },
    );
    if (!response.ok) {
      throw new Error(`jobs API request failed with status ${response.status}`);
    }
    const payload = await response.json();
    if (!payload || !Array.isArray(payload.jobs)) {
      throw new Error("jobs API payload is missing a jobs array");
    }
    if (!Number.isInteger(payload.total_count) || payload.total_count < 0) {
      throw new Error("jobs API payload is missing total_count");
    }
    if (totalCount === null) totalCount = payload.total_count;
    else if (payload.total_count !== totalCount) {
      throw new Error("jobs API total_count changed during pagination");
    }

    jobs.push(...payload.jobs);
    if (jobs.length > totalCount) {
      throw new Error("jobs API pagination returned more jobs than total_count");
    }
    if (jobs.length === totalCount) {
      return { jobs, totalCount, pages: page };
    }
    if (payload.jobs.length === 0) {
      throw new Error("jobs API pagination ended before total_count");
    }
    page += 1;
  }

  throw new Error("jobs API pagination exceeded the page budget");
}

export async function fetchPagedCollection({
  fetchImpl = fetch,
  urlForPage,
  token,
  itemsKey,
}) {
  const items = [];
  let page = 1;
  while (page <= MAX_PAGES) {
    const response = await fetchImpl(urlForPage(page), {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    if (!response.ok) {
      throw new Error(`GitHub API request failed with status ${response.status}`);
    }
    const payload = await response.json();
    const pageItems = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.[itemsKey])
        ? payload[itemsKey]
        : null;
    if (!pageItems) {
      throw new Error("GitHub API payload is missing the expected collection");
    }
    items.push(...pageItems);
    const total = Array.isArray(payload) ? null : payload.total_count;
    if (Number.isInteger(total)) {
      if (items.length === total) return items;
      if (pageItems.length === 0) {
        throw new Error("GitHub API pagination ended before total_count");
      }
    } else if (pageItems.length < DEFAULT_PER_PAGE) {
      return items;
    }
    page += 1;
  }
  throw new Error("GitHub API pagination exceeded the page budget");
}

export function parseLinkNext(linkHeader) {
  if (typeof linkHeader !== "string" || linkHeader.length === 0) return null;
  for (const part of linkHeader.split(",")) {
    const match = part.match(/<([^>]+)>;\s*rel="next"/u);
    if (match) return match[1];
  }
  return null;
}
