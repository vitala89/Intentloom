import {
  runLocalSecurityAdapters,
  type SecurityAdapterCategory,
} from "@intentloom/application";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecurityScanCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { flags, values, root, fileSystem, io } = context;
  const rawCategory = values.get("--category");
  const categories = rawCategory
    ? ([rawCategory] as SecurityAdapterCategory[])
    : undefined;

  const results = await runLocalSecurityAdapters(
    {
      root,
      ...(categories !== undefined ? { categories } : {}),
    },
    fileSystem,
  );
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(results, null, 2));
  } else {
    const total = results.reduce((acc, r) => acc + r.totalCount, 0);
    const lines = [
      `Ran ${results.length} security adapters (${total} total findings discovered):`,
      ...results.map(
        (r) =>
          `- [${r.adapter.category}] ${r.adapter.name}: ${r.totalCount} findings`,
      ),
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
