import { resolve } from "node:path";
import { ignoredScanPath, type FileSystem } from "@intentloom/application";

export function normalizeDoctorScanEntries(
  root: string,
  entries: readonly string[],
): string[] {
  return entries
    .map((entry) => entry.replaceAll("\\", "/"))
    .map((entry) =>
      entry.startsWith(`${root}/`) ? entry.slice(root.length + 1) : entry,
    )
    .filter((entry) => !ignoredScanPath(entry))
    .sort();
}

function recordOwnedSkillPath(
  record: unknown,
  ownedSkillPaths: Set<string>,
): void {
  if (typeof record !== "object" || record === null) return;
  const path = (record as Record<string, unknown>).path;
  const ownership = (record as Record<string, unknown>).ownership;
  if (typeof path === "string" && ownership === "aif-owned-generated")
    ownedSkillPaths.add(path);
}

export async function readOwnedGeneratedSkillPaths(
  root: string,
  fileSystem: FileSystem,
): Promise<Set<string>> {
  const ownedSkillPaths = new Set<string>();
  const sourceMapPath = resolve(root, ".aif/source-map.json");
  if (!(await fileSystem.exists(sourceMapPath))) return ownedSkillPaths;
  try {
    const sourceMap = JSON.parse(await fileSystem.read(sourceMapPath)) as {
      files?: unknown;
    };
    if (!Array.isArray(sourceMap.files)) return ownedSkillPaths;
    for (const record of sourceMap.files)
      recordOwnedSkillPath(record, ownedSkillPaths);
  } catch {
    /* source-map validation reports malformed ownership metadata separately */
  }
  return ownedSkillPaths;
}

function doctorSkillDocumentPath(root: string, entry: string): string {
  const absolute = entry.startsWith(root) ? entry : resolve(root, entry);
  return absolute.startsWith(`${root}/`)
    ? absolute.slice(root.length + 1)
    : entry;
}

export async function discoverDoctorSkillDocuments(
  root: string,
  fileSystem: FileSystem,
  entries: readonly string[],
  ownedSkillPaths: ReadonlySet<string>,
): Promise<Array<{ path: string; content: string }>> {
  return Promise.all(
    entries
      .filter(
        (entry) =>
          entry.endsWith("/SKILL.md") &&
          (entry.startsWith("skills/") || ownedSkillPaths.has(entry)),
      )
      .map(async (entry) => {
        const absolute = entry.startsWith(root) ? entry : resolve(root, entry);
        return {
          path: doctorSkillDocumentPath(root, entry),
          content: await fileSystem.read(absolute),
        };
      }),
  );
}
