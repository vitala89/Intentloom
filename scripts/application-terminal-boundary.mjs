import { posix } from "node:path";
import { SyntaxKind as Kind } from "typescript/unstable/ast";

const applicationRoot = "packages/application/src/";
const processModules = new Set(["node:process", "process"]);
const terminalMembers = new Set([
  "argv",
  "argv0",
  "stdin",
  "stdout",
  "stderr",
  "exit",
  "exitCode",
  "reallyExit",
]);
const CLI_SYMBOL =
  /^(?:run\w*Cli\w*Command|(?:render|format)\w*(?:Cli|Terminal)\w*|\w*Cli(?:Result|ExitCode)|render(?:ExternalSpecializedPack|Quality(?:Standards|Catalog|Graph)|ApprovalPreview|Foundation(?:Blueprint|Discovery|Workshop|Scaffold)|Inception(?:NewProject|Session)|(?:BoundedExecution|ContinuousLoop|ExistingProject|FeatureIntent)Workspace)\w*Text|externalSpecializedPack(?:Preview|Apply)ExitCode|doctorExitCode)$/u;
const recordMembers = new Set(["exitCode", "stdout", "stderr"]);

function isLiteral(token) {
  return (
    token?.kind === Kind.StringLiteral ||
    token?.kind === Kind.NoSubstitutionTemplateLiteral
  );
}

function isAccessOperator(token) {
  return token?.kind === Kind.DotToken || token?.kind === Kind.QuestionDotToken;
}

function memberAt(tokens, index) {
  const operator = tokens[index];
  const bracket = operator?.kind === Kind.QuestionDotToken ? index + 1 : index;
  if (tokens[bracket]?.kind === Kind.OpenBracketToken) {
    const key = tokens[bracket + 1];
    if (
      isLiteral(key) &&
      tokens[bracket + 2]?.kind === Kind.CloseBracketToken
    ) {
      return { name: key.text, end: bracket + 2 };
    }
  } else if (isAccessOperator(operator)) {
    return { name: tokens[index + 1]?.text, end: index + 1 };
  }
  return undefined;
}

function processClauses(tokens, aliases, report) {
  let start = -1;
  for (let index = 0; index < tokens.length; index += 1) {
    const kind = tokens[index].kind;
    if (kind === Kind.ImportKeyword || kind === Kind.ExportKeyword)
      start = index;
    if (kind === Kind.SemicolonToken) start = -1;
    const module = tokens[index + 1];
    if (
      kind !== Kind.FromKeyword ||
      start < 0 ||
      module?.kind !== Kind.StringLiteral ||
      !processModules.has(module.text)
    )
      continue;
    const clause = tokens.slice(start + 1, index);
    if (clause[0]?.kind !== Kind.TypeKeyword) {
      processBindings(clause, tokens[start].kind, aliases, report);
    }
    start = -1;
  }
}

function processBindings(clause, keyword, aliases, report) {
  const exported = keyword === Kind.ExportKeyword;
  if (!exported && clause[0]?.kind === Kind.Identifier)
    aliases.add(clause[0].text);
  for (let index = 0; index < clause.length; index += 1) {
    const { kind, text } = clause[index];
    const previous = clause[index - 1]?.kind;
    const alias =
      clause[index + 1]?.kind === Kind.AsKeyword
        ? clause[index + 2]
        : undefined;
    if (kind === Kind.AsteriskToken || (text === "default" && alias)) {
      if (exported) report("forwarded Node process binding");
      else if (alias) aliases.add(alias.text);
      continue;
    }
    if (
      (previous === Kind.OpenBraceToken || previous === Kind.CommaToken) &&
      terminalMembers.has(text)
    ) {
      report(`Node process terminal binding "${text}"`);
    }
  }
}

function processReceiver(tokens, index, aliases) {
  const token = tokens[index];
  if (
    (token.kind !== Kind.Identifier &&
      token.kind !== Kind.ImportKeyword &&
      token.kind !== Kind.RequireKeyword) ||
    isAccessOperator(tokens[index - 1])
  )
    return -1;
  if (aliases.has(token.text)) return index;
  if (token.text === "globalThis" || token.text === "global") {
    const member = memberAt(tokens, index + 1);
    if (member?.name === "process") return member.end;
  }
  if (
    (token.text === "require" || token.kind === Kind.ImportKeyword) &&
    tokens[index + 1]?.kind === Kind.OpenParenToken &&
    tokens[index + 2]?.kind === Kind.StringLiteral &&
    processModules.has(tokens[index + 2].text) &&
    tokens[index + 3]?.kind === Kind.CloseParenToken
  )
    return index + 3;
  return -1;
}

function recordProcessBinding(tokens, index, end, aliases, report) {
  const binding = tokens[index - 2];
  const after = tokens[end + 1]?.kind;
  if (tokens[index - 1]?.kind !== Kind.EqualsToken) return;
  if (binding?.kind === Kind.CloseBraceToken) {
    for (let cursor = index - 3; cursor >= 0; cursor -= 1) {
      const kind = tokens[cursor].kind;
      if (kind === Kind.OpenBraceToken || kind === Kind.SemicolonToken) break;
      if (
        terminalMembers.has(tokens[cursor].text) &&
        [Kind.OpenBraceToken, Kind.CommaToken].includes(
          tokens[cursor - 1]?.kind,
        )
      ) {
        report(`Node process terminal binding "${tokens[cursor].text}"`);
      }
    }
  }
  if (
    binding?.kind === Kind.Identifier &&
    (after === undefined ||
      after === Kind.SemicolonToken ||
      after === Kind.CommaToken) &&
    [Kind.ConstKeyword, Kind.LetKeyword, Kind.VarKeyword].includes(
      tokens[index - 3]?.kind,
    )
  ) {
    aliases.add(binding.text);
  }
}

function checkProcessAccess(tokens, report) {
  const aliases = new Set(["process"]);
  processClauses(tokens, aliases, report);
  for (let index = 0; index < tokens.length; index += 1) {
    const receiver = processReceiver(tokens, index, aliases);
    if (receiver < 0) continue;
    const member = memberAt(tokens, receiver + 1);
    if (member && terminalMembers.has(member.name)) {
      report(`Node process terminal member "${member.name}"`);
    }
    recordProcessBinding(tokens, index, receiver, aliases, report);
  }
}

function legacyDoctorSymbol(path, tokens, index) {
  if (tokens[index].text !== "doctorExitCode") return false;
  const before = tokens[index - 1]?.kind;
  const after = tokens[index + 1]?.kind;
  if (
    path ===
    applicationRoot + "project-lifecycle/project-lifecycle-contracts.ts"
  ) {
    return before === Kind.FunctionKeyword && after === Kind.OpenParenToken;
  }
  return (
    path === applicationRoot + "index.ts" &&
    tokens[index - 2]?.kind === Kind.ExportKeyword &&
    before === Kind.OpenBraceToken &&
    after === Kind.CloseBraceToken &&
    tokens[index + 2]?.kind === Kind.FromKeyword &&
    tokens[index + 3]?.text ===
      "./project-lifecycle/project-lifecycle-contracts.js"
  );
}

function legacyGraphifyCapture(path, tokens, start, end) {
  if (path !== applicationRoot + "graphify-adapter.ts") return false;
  const declaration =
    "type GraphifyExecRunner = ( command : string , args : string [ ]";
  const shape = tokens
    .slice(start, end + 1)
    .map(({ text }) => text)
    .join(" ");
  if (shape !== "{ stdout : string ; stderr ? : string ; exitCode : number }")
    return false;
  return ["", " ,"].some((trailingComma) => {
    const prefix = `${declaration}${trailingComma} ) => Promise <`;
    const length = prefix.split(" ").length;
    return (
      tokens
        .slice(start - length, start)
        .map(({ text }) => text)
        .join(" ") === prefix
    );
  });
}

function recordKey(tokens, index) {
  const token = tokens[index];
  if (token.kind !== Kind.Identifier && !isLiteral(token)) return undefined;
  if (!recordMembers.has(token.text)) return undefined;
  const next = tokens[index + 1]?.kind;
  const previous = tokens[index - 1]?.kind;
  if (previous === Kind.CaseKeyword) return undefined;
  if (
    next === Kind.ColonToken ||
    (next === Kind.QuestionToken && tokens[index + 2]?.kind === Kind.ColonToken)
  ) {
    return token.text;
  }
  if (
    (previous === Kind.OpenBraceToken || previous === Kind.CommaToken) &&
    (next === Kind.CommaToken || next === Kind.CloseBraceToken)
  )
    return token.text;
  return undefined;
}

function checkOutcomeRecords(path, tokens, report) {
  const stack = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const { kind } = tokens[index];
    if (kind === Kind.OpenBraceToken) {
      stack.push({ start: index, fields: new Set() });
    } else if (kind === Kind.OpenParenToken || kind === Kind.OpenBracketToken) {
      stack.push(null);
    } else if (kind === Kind.CloseBraceToken) {
      const record = stack.pop();
      if (
        record?.fields.has("exitCode") &&
        record.fields.size > 1 &&
        !legacyGraphifyCapture(path, tokens, record.start, index)
      ) {
        report("CLI outcome record pairs exitCode with stdout or stderr");
      }
    } else if (
      kind === Kind.CloseParenToken ||
      kind === Kind.CloseBracketToken
    ) {
      stack.pop();
    } else if (stack.at(-1)) {
      const key = recordKey(tokens, index);
      if (key) stack.at(-1).fields.add(key);
    }
  }
}

export function checkApplicationTerminalBoundary(path, tokens, violations) {
  const report = (reason) =>
    violations.add(`application-terminal: ${path} -> ${reason}`);
  const stem = posix.basename(path, posix.extname(path));
  if (
    /^(?:cli-|terminal-)|-(?:cli|cli-command|terminal-command|terminal-renderer)$/u.test(
      stem,
    )
  ) {
    report("CLI or terminal adapter filename");
  }
  for (const [index, token] of tokens.entries()) {
    if (
      token.kind === Kind.Identifier &&
      CLI_SYMBOL.test(token.text) &&
      !legacyDoctorSymbol(path, tokens, index)
    )
      report(`terminal symbol "${token.text}"`);
  }
  checkProcessAccess(tokens, report);
  checkOutcomeRecords(path, tokens, report);
}
