import { cwd } from "node:process";
import { nodeFileSystem } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import { runProposalApplyCommand } from "./proposal-apply-command.js";
import { runProposalApproveCommand } from "./proposal-approve-command.js";
import type {
  ProposalCliDependencies,
  ProposalCliExitCode,
  ProposalCliIo,
  ProposalCommandContext,
} from "./proposal-contracts.js";
import { runProposalCreateCommand } from "./proposal-create-command.js";
import { runProposalGetCommand } from "./proposal-get-command.js";
import { runProposalListCommand } from "./proposal-list-command.js";
import { parseProposalArguments } from "./proposal-parse.js";
import { runProposalPlanCommand } from "./proposal-plan-command.js";

export type { ProposalCliDependencies, ProposalCliExitCode, ProposalCliIo };

export async function runProposalCommand(
  args: readonly string[],
  dependencies: ProposalCliDependencies,
  io: ProposalCliIo,
): Promise<ProposalCliExitCode> {
  const parsed = parseProposalArguments(args);
  const fileSystem = dependencies.fileSystem ?? nodeFileSystem;
  const root = parsed.values.get("--root") ?? cwd();
  const context: ProposalCommandContext = {
    args,
    flags: parsed.flags,
    values: parsed.values,
    root,
    json: parsed.flags.has("--json"),
    fileSystem,
    io,
  };

  if (parsed.subcommand === "list") return runProposalListCommand(context);
  if (parsed.subcommand === "get") return runProposalGetCommand(context);
  if (parsed.subcommand === "create") return runProposalCreateCommand(context);
  if (parsed.subcommand === "approve")
    return runProposalApproveCommand(context);
  if (parsed.subcommand === "plan") return runProposalPlanCommand(context);
  if (parsed.subcommand === "apply") return runProposalApplyCommand(context);
  throw new CliUsageError(
    `unsupported proposal subcommand: ${parsed.subcommand}`,
  );
}
