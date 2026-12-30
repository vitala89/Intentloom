import { cwd } from "node:process";

export interface DoctorArguments {
  readonly root: string;
  readonly profile?: string;
  readonly adapters?: string;
  readonly json: boolean;
  readonly daemonEndpoint?: string;
  readonly daemonTokenFile?: string;
}

const legacyBooleanFlags = new Set([
  "--cache",
  "--dry-run",
  "--force",
  "--json",
  "--plan",
  "--strict",
  "--enable",
  "--disable",
  "--clear",
]);
const valueFlags = new Set([
  "--root",
  "--profile",
  "--adapters",
  "--daemon-endpoint",
  "--daemon-token-file",
]);

export const doctorUsage =
  "Usage: intentloom doctor [PROJECT_PATH|--root PATH] [--profile PROFILE] [--adapters LIST] [--json] [--dry-run] [--daemon-endpoint ENDPOINT --daemon-token-file PATH]";

export function parseDoctorArguments(args: readonly string[]): DoctorArguments {
  const flags = new Set<string>();
  const values = new Map<string, string>();

  for (let index = 1; index < args.length; index += 1) {
    const token = args[index]!;
    if (legacyBooleanFlags.has(token)) {
      flags.add(token);
      continue;
    }
    if (!token.startsWith("--")) {
      if (values.has("--root"))
        throw new Error("project path specified more than once");
      values.set("--root", token);
      continue;
    }
    if (!valueFlags.has(token)) throw new Error(`unknown option: ${token}`);
    const value = args[index + 1];
    if (value === undefined || value.startsWith("--"))
      throw new Error(`missing value for ${token}`);
    if (token === "--root" && values.has("--root"))
      throw new Error("project path specified more than once");
    values.set(token, value);
    index += 1;
  }

  const hasEndpoint = values.has("--daemon-endpoint");
  const hasTokenFile = values.has("--daemon-token-file");
  if (hasEndpoint !== hasTokenFile)
    throw new Error(
      "--daemon-endpoint and --daemon-token-file must be used together",
    );

  return {
    root: values.get("--root") ?? cwd(),
    ...(values.has("--profile") ? { profile: values.get("--profile")! } : {}),
    ...(values.has("--adapters")
      ? { adapters: values.get("--adapters")! }
      : {}),
    json: flags.has("--json"),
    ...(hasEndpoint
      ? {
          daemonEndpoint: values.get("--daemon-endpoint")!,
          daemonTokenFile: values.get("--daemon-token-file")!,
        }
      : {}),
  };
}
