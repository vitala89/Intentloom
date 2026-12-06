import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";
import { LanguageVariant, SyntaxKind } from "typescript/unstable/ast";
import { createScanner } from "typescript/unstable/ast/scanner";

const EXCEPTION_PATH = "docs/governance/dependency-exceptions.json";
const SOURCE_SCOPES = ["packages", "apps", "scripts"];
const SOURCE_FILE = /\.(?:ts|tsx|js|jsx|mjs|cjs)$/i;
const DECLARATION_FILE = /\.d\.[cm]?ts$/i;
const EXCEPTION_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALIDATOR_ALLOWED_PACKAGES = new Set([
  "@intentloom/core",
  "@intentloom/protocol",
]);
const APPLICATION_FORBIDDEN_PACKAGES = new Set([
  "intentloom",
  "@intentloom/cli",
  "@intentloom/daemon",
  "@intentloom/mcp-server",
  "@intentloom/desktop",
]);
const APPLICATION_FORBIDDEN_DIRS = [
  "packages/cli/",
  "packages/daemon/",
  "packages/mcp-server/",
  "apps/desktop/",
];

const EXPRESSION_END_TOKENS = new Set([
  SyntaxKind.Identifier,
  SyntaxKind.PrivateIdentifier,
  SyntaxKind.NumericLiteral,
  SyntaxKind.BigIntLiteral,
  SyntaxKind.StringLiteral,
  SyntaxKind.RegularExpressionLiteral,
  SyntaxKind.NoSubstitutionTemplateLiteral,
  SyntaxKind.TemplateTail,
  SyntaxKind.CloseParenToken,
  SyntaxKind.CloseBracketToken,
  SyntaxKind.CloseBraceToken,
  SyntaxKind.PlusPlusToken,
  SyntaxKind.MinusMinusToken,
  SyntaxKind.ThisKeyword,
  SyntaxKind.SuperKeyword,
  SyntaxKind.TrueKeyword,
  SyntaxKind.FalseKeyword,
  SyntaxKind.NullKeyword,
]);

function isTrivia(kind) {
  return (
    kind === SyntaxKind.NewLineTrivia ||
    kind === SyntaxKind.WhitespaceTrivia ||
    kind === SyntaxKind.SingleLineCommentTrivia ||
    kind === SyntaxKind.MultiLineCommentTrivia ||
    kind === SyntaxKind.ConflictMarkerTrivia ||
    kind === SyntaxKind.NonTextFileMarkerTrivia ||
    kind === SyntaxKind.JsxTextAllWhiteSpaces
  );
}

function advanceTemplateDepth(kind, templateStack) {
  if (kind === SyntaxKind.TemplateHead) templateStack.push(0);
  else if (kind === SyntaxKind.TemplateTail) templateStack.pop();
  else if (kind === SyntaxKind.OpenBraceToken && templateStack.length > 0) {
    templateStack[templateStack.length - 1] += 1;
  } else if (kind === SyntaxKind.CloseBraceToken && templateStack.length > 0) {
    templateStack[templateStack.length - 1] -= 1;
  }
}

function scannedTokens(source, filePath) {
  const variant = /\.(?:tsx|jsx)$/i.test(filePath)
    ? LanguageVariant.JSX
    : LanguageVariant.Standard;
  const scanner = createScanner(false, variant, source);
  const tokens = [];
  const templateStack = [];
  let previousNonTrivia = SyntaxKind.Unknown;
  let position = 0;

  while (position < source.length) {
    scanner.resetTokenState(position);
    let kind = scanner.scan();
    if (kind === SyntaxKind.EndOfFile) break;
    if (
      kind === SyntaxKind.CloseBraceToken &&
      templateStack.length > 0 &&
      templateStack.at(-1) === 0
    ) {
      kind = scanner.reScanTemplateToken(false);
    } else if (
      (kind === SyntaxKind.SlashToken ||
        kind === SyntaxKind.SlashEqualsToken) &&
      !EXPRESSION_END_TOKENS.has(previousNonTrivia)
    ) {
      kind = scanner.reScanSlashToken();
    }
    const end = scanner.getTokenEnd();
    if (end <= position) {
      position += 1;
      continue;
    }
    advanceTemplateDepth(kind, templateStack);
    if (!isTrivia(kind)) {
      tokens.push({
        kind,
        text: kind === SyntaxKind.StringLiteral ? scanner.getTokenValue() : "",
      });
      previousNonTrivia = kind;
    }
    position = end;
  }
  return tokens;
}

function clauseKind(tokens, fromIndex) {
  for (let index = fromIndex - 1; index >= 0; index -= 1) {
    const kind = tokens[index]?.kind;
    if (kind === SyntaxKind.SemicolonToken) return null;
    if (kind === SyntaxKind.ImportKeyword) return "import";
    if (kind === SyntaxKind.ExportKeyword) return "export";
  }
  return null;
}

export function parseModuleSpecifiers(source, filePath = "module.ts") {
  const tokens = scannedTokens(source, filePath);
  const imports = [];
  const reexports = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (
      token?.kind === SyntaxKind.ImportKeyword &&
      tokens[index + 1]?.kind === SyntaxKind.StringLiteral
    ) {
      imports.push(tokens[index + 1].text);
      continue;
    }
    if (
      token?.kind === SyntaxKind.ImportKeyword &&
      tokens[index + 1]?.kind === SyntaxKind.OpenParenToken &&
      tokens[index + 2]?.kind === SyntaxKind.StringLiteral
    ) {
      imports.push(tokens[index + 2].text);
      continue;
    }
    if (token?.kind !== SyntaxKind.FromKeyword) continue;
    const specifier = tokens[index + 1];
    if (specifier?.kind !== SyntaxKind.StringLiteral) continue;
    const clause = clauseKind(tokens, index);
    if (clause === "import") imports.push(specifier.text);
    else if (clause === "export") reexports.push(specifier.text);
  }
  return { imports, reexports };
}

function toSourceMap(input) {
  return input instanceof Map ? input : new Map(Object.entries(input));
}

function resolveRelativeInMap(fromFile, specifier, sources) {
  if (!specifier.startsWith(".")) return null;
  const lexical = posix.normalize(
    posix.join(posix.dirname(fromFile), specifier),
  );
  const stem = lexical.replace(/\.(?:js|jsx|mjs|cjs)$/i, "");
  const candidates =
    stem !== lexical
      ? [
          `${stem}.ts`,
          `${stem}.tsx`,
          `${stem}.js`,
          `${stem}.mjs`,
          `${stem}.cjs`,
          `${stem}/index.ts`,
          `${stem}/index.tsx`,
        ]
      : [
          lexical,
          `${lexical}.ts`,
          `${lexical}.tsx`,
          `${lexical}/index.ts`,
          `${lexical}/index.tsx`,
        ];
  return candidates.find((candidate) => sources.has(candidate)) ?? null;
}

function stronglyConnectedComponents(nodes, dependencies) {
  const index = new Map();
  const low = new Map();
  const stack = [];
  const onStack = new Set();
  const components = [];
  let next = 0;

  const visit = (node) => {
    index.set(node, next);
    low.set(node, next);
    next += 1;
    stack.push(node);
    onStack.add(node);
    for (const dependency of dependencies(node)) {
      if (!index.has(dependency)) {
        visit(dependency);
        low.set(node, Math.min(low.get(node), low.get(dependency)));
      } else if (onStack.has(dependency)) {
        low.set(node, Math.min(low.get(node), index.get(dependency)));
      }
    }
    if (low.get(node) !== index.get(node)) return;
    const component = [];
    let cursor = "";
    do {
      cursor = stack.pop() ?? "";
      onStack.delete(cursor);
      component.push(cursor);
    } while (cursor !== node);
    if (component.length > 1) components.push(component.toSorted());
  };

  for (const node of nodes) {
    if (!index.has(node)) visit(node);
  }
  return components.toSorted((left, right) =>
    left.join().localeCompare(right.join()),
  );
}

export function cyclesForRoot(
  input,
  root,
  { includeReexports = true, parsedByFile = null } = {},
) {
  const sources = toSourceMap(input);
  const prefix = `${root}/`;
  const rootFiles = [...sources.keys()]
    .filter((path) => path.startsWith(prefix))
    .toSorted();
  const relativeFiles = rootFiles.map((path) => path.slice(prefix.length));
  const known = new Set(relativeFiles);
  const importTargets = new Map();
  const reexportTargets = new Map();
  const combinedTargets = new Map();

  for (const fullPath of rootFiles) {
    const owner = fullPath.slice(prefix.length);
    const parsed =
      parsedByFile?.get(fullPath) ??
      parseModuleSpecifiers(sources.get(fullPath) ?? "", fullPath);
    const toLocal = (list) =>
      [
        ...new Set(
          list
            .map((spec) => resolveRelativeInMap(fullPath, spec, sources))
            .filter(
              (resolved) => resolved !== null && resolved.startsWith(prefix),
            )
            .map((resolved) => resolved.slice(prefix.length))
            .filter((target) => known.has(target)),
        ),
      ].toSorted();
    const imp = toLocal(parsed.imports);
    const reexp = includeReexports ? toLocal(parsed.reexports) : [];
    importTargets.set(owner, imp);
    reexportTargets.set(owner, reexp);
    combinedTargets.set(owner, [...new Set([...imp, ...reexp])].toSorted());
  }

  const components = stronglyConnectedComponents(
    relativeFiles,
    (node) => combinedTargets.get(node) ?? [],
  );
  return components.map((files) => {
    const memberSet = new Set(files);
    const edges = [];
    for (const owner of files) {
      for (const target of importTargets.get(owner) ?? []) {
        if (memberSet.has(target)) edges.push(`${owner} --import--> ${target}`);
      }
      for (const target of reexportTargets.get(owner) ?? []) {
        if (memberSet.has(target)) {
          edges.push(`${owner} --re-export--> ${target}`);
        }
      }
    }
    return { root, files, edges: edges.toSorted() };
  });
}

function ownerRootOf(filePath) {
  const parts = filePath.split("/");
  if (parts[0] === "packages" && parts[2] === "src" && parts.length > 3) {
    return `packages/${parts[1]}/src`;
  }
  if (filePath.startsWith("apps/desktop/src/")) return "apps/desktop/src";
  return null;
}

function targetRootForSpecifier(fromFile, specifier) {
  if (specifier.startsWith(".")) {
    const lexical = posix.normalize(
      posix.join(posix.dirname(fromFile), specifier),
    );
    return ownerRootOf(lexical);
  }
  const pkg = workspacePackageName(specifier);
  if (pkg === null) return null;
  if (pkg === "intentloom" || pkg === "@intentloom/cli") {
    return "packages/cli/src";
  }
  if (pkg === "@intentloom/desktop") return "apps/desktop/src";
  return `packages/${pkg.slice("@intentloom/".length)}/src`;
}

function crossPackageCycles(roots, parsedByFile) {
  const knownRoots = new Set(roots);
  const importEdges = new Map(roots.map((root) => [root, new Set()]));
  const reexportEdges = new Map(roots.map((root) => [root, new Set()]));
  for (const [file, parsed] of parsedByFile.entries()) {
    const owner = ownerRootOf(file);
    if (!owner || !knownRoots.has(owner)) continue;
    for (const spec of parsed.imports) {
      const target = targetRootForSpecifier(file, spec);
      if (target && target !== owner && knownRoots.has(target)) {
        importEdges.get(owner).add(target);
      }
    }
    for (const spec of parsed.reexports) {
      const target = targetRootForSpecifier(file, spec);
      if (target && target !== owner && knownRoots.has(target)) {
        reexportEdges.get(owner).add(target);
      }
    }
  }
  const components = stronglyConnectedComponents(roots, (root) =>
    [
      ...new Set([
        ...(importEdges.get(root) ?? []),
        ...(reexportEdges.get(root) ?? []),
      ]),
    ].toSorted(),
  );
  return components.map((files) => {
    const members = new Set(files);
    const edges = [];
    for (const owner of files) {
      for (const target of [...(importEdges.get(owner) ?? [])].toSorted()) {
        if (members.has(target)) edges.push(`${owner} --import--> ${target}`);
      }
      for (const target of [...(reexportEdges.get(owner) ?? [])].toSorted()) {
        if (members.has(target)) {
          edges.push(`${owner} --re-export--> ${target}`);
        }
      }
    }
    return { root: "workspace", files, edges: edges.toSorted() };
  });
}

function discoverCycleRoots(paths) {
  const roots = new Set();
  for (const path of paths) {
    const root = ownerRootOf(path);
    if (root) roots.add(root);
  }
  return [...roots].toSorted();
}

function workspacePackageName(specifier) {
  if (specifier === "intentloom" || specifier.startsWith("intentloom/")) {
    return "intentloom";
  }
  if (!specifier.startsWith("@intentloom/")) return null;
  const parts = specifier.split("/");
  return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : null;
}

function checkSpecifierLayers(fromFile, specifier, violations) {
  const lexicalTarget = specifier.startsWith(".")
    ? posix.normalize(posix.join(posix.dirname(fromFile), specifier))
    : null;
  if (
    !fromFile.startsWith("tests/") &&
    (lexicalTarget === "tests" ||
      lexicalTarget?.startsWith("tests/") ||
      specifier === "tests" ||
      specifier.startsWith("tests/"))
  ) {
    violations.add(`no-imports-from-tests: ${fromFile} -> ${specifier}`);
  }

  const pkg = workspacePackageName(specifier);
  if (fromFile.startsWith("apps/desktop/src/")) {
    const escapesDesktop =
      lexicalTarget !== null && !lexicalTarget.startsWith("apps/desktop/src/");
    if (escapesDesktop || (pkg !== null && pkg !== "@intentloom/protocol")) {
      violations.add(`desktop-layer: ${fromFile} -> ${specifier}`);
    }
    return;
  }
  if (fromFile.startsWith("packages/protocol/")) {
    const escapesProtocol =
      lexicalTarget !== null && !lexicalTarget.startsWith("packages/protocol/");
    if (escapesProtocol || pkg !== null) {
      violations.add(
        `protocol-no-workspace-imports: ${fromFile} -> ${specifier}`,
      );
    }
    return;
  }
  if (fromFile.startsWith("packages/core/")) {
    const escapesCore =
      lexicalTarget !== null && !lexicalTarget.startsWith("packages/core/");
    if (escapesCore || pkg !== null) {
      violations.add(`core-no-workspace-imports: ${fromFile} -> ${specifier}`);
    }
    return;
  }
  if (fromFile.startsWith("packages/validator/")) {
    const escapesValidator =
      lexicalTarget !== null &&
      !lexicalTarget.startsWith("packages/validator/") &&
      !lexicalTarget.startsWith("packages/core/") &&
      !lexicalTarget.startsWith("packages/protocol/");
    if (
      escapesValidator ||
      (pkg !== null && !VALIDATOR_ALLOWED_PACKAGES.has(pkg))
    ) {
      violations.add(`validator-layer: ${fromFile} -> ${specifier}`);
    }
    return;
  }
  if (fromFile.startsWith("packages/application/")) {
    const hitsForbiddenDir =
      lexicalTarget !== null &&
      APPLICATION_FORBIDDEN_DIRS.some((dir) => lexicalTarget.startsWith(dir));
    if (
      hitsForbiddenDir ||
      (pkg !== null && APPLICATION_FORBIDDEN_PACKAGES.has(pkg))
    ) {
      violations.add(`application-layer: ${fromFile} -> ${specifier}`);
    }
  }
}

export function collectDependencyReport(input) {
  const sources = toSourceMap(input);
  const parsedByFile = new Map();
  for (const [path, source] of sources.entries()) {
    if (!SOURCE_FILE.test(path) || DECLARATION_FILE.test(path)) continue;
    parsedByFile.set(path, parseModuleSpecifiers(source, path));
  }

  const roots = discoverCycleRoots(parsedByFile.keys());
  const cycles = [
    ...roots.flatMap((root) =>
      cyclesForRoot(sources, root, { includeReexports: true, parsedByFile }),
    ),
    ...crossPackageCycles(roots, parsedByFile),
  ];

  const violations = new Set();
  for (const [path, parsed] of parsedByFile.entries()) {
    for (const specifier of [...parsed.imports, ...parsed.reexports]) {
      checkSpecifierLayers(path, specifier, violations);
    }
  }

  return {
    cycles,
    layerViolations: [...violations].toSorted(),
  };
}

function sameStringList(left, right) {
  return (
    left.length === right.length &&
    left.every((item, index) => item === right[index])
  );
}

function validateExceptionEntryShape(entry, seenNames, fileExists, errors) {
  if (!entry || typeof entry !== "object") {
    errors.push("cycle-exception: expected an exception object");
    return false;
  }
  const { name, root, followUp, files } = entry;
  if (typeof name !== "string" || !EXCEPTION_NAME.test(name)) {
    errors.push(`cycle-exception: invalid exception name "${String(name)}"`);
    return false;
  }
  if (seenNames.has(name)) {
    errors.push(`cycle-exception: duplicate exception name "${name}"`);
    return false;
  }
  seenNames.add(name);
  if (typeof root !== "string" || root.length === 0) {
    errors.push(`cycle-exception: missing root for "${name}"`);
    return false;
  }
  if (typeof followUp !== "string" || !fileExists(followUp)) {
    errors.push(
      `cycle-exception: followUp target does not exist for "${name}": ${String(followUp)}`,
    );
  }
  if (
    !Array.isArray(files) ||
    files.length < 2 ||
    files.some((item) => typeof item !== "string") ||
    new Set(files).size !== files.length ||
    !sameStringList(files, files.toSorted())
  ) {
    errors.push(
      `cycle-exception: "${name}" must list at least two unique sorted files`,
    );
    return false;
  }
  return true;
}

function checkAgainstBaseline(entry, baselineDoc, errors) {
  if (baselineDoc?.unrecordedBase) {
    const allowedInBase = baselineDoc.cycles.some(
      (cycle) =>
        cycle.root === entry.root &&
        entry.files.every((file) => cycle.files.includes(file)),
    );
    if (!allowedInBase) {
      errors.push(
        `cycle-exception: new exception is forbidden: "${entry.name}"`,
      );
    }
    return;
  }
  const baseByName = new Map(
    (baselineDoc?.cycles ?? []).map((item) => [item.name, item]),
  );
  const baseEntry = baseByName.get(entry.name);
  if (!baseEntry) {
    errors.push(`cycle-exception: new exception is forbidden: "${entry.name}"`);
    return;
  }
  if (baseEntry.root !== entry.root) {
    errors.push(
      `cycle-exception: changing root of exception "${entry.name}" is forbidden`,
    );
    return;
  }
  const allowedFiles = new Set(baseEntry.files);
  for (const file of entry.files) {
    if (!allowedFiles.has(file)) {
      errors.push(
        `cycle-exception: adding file to exception "${entry.name}" is forbidden: ${file}`,
      );
    }
  }
}

export function validateDependencyExceptions(
  report,
  exceptionsDoc,
  baselineDoc,
  { fileExists = existsSync } = {},
) {
  const errors = [...report.layerViolations];
  if (
    !exceptionsDoc ||
    typeof exceptionsDoc !== "object" ||
    !sameStringList(Object.keys(exceptionsDoc), ["cycles"]) ||
    !Array.isArray(exceptionsDoc.cycles)
  ) {
    errors.push(
      'cycle-exception: exceptions file must contain only a "cycles" array',
    );
    return errors;
  }

  const seenNames = new Set();
  const validEntries = exceptionsDoc.cycles.filter((entry) =>
    validateExceptionEntryShape(entry, seenNames, fileExists, errors),
  );

  const matchedEntryNames = new Set();
  for (const cycle of report.cycles) {
    const match = validEntries.find(
      (entry) =>
        entry.root === cycle.root && sameStringList(entry.files, cycle.files),
    );
    if (match) {
      matchedEntryNames.add(match.name);
    } else {
      errors.push(
        `cycle: unrecorded cycle in ${cycle.root} [${cycle.files.join(", ")}] (${cycle.edges.join("; ")})`,
      );
    }
  }

  for (const entry of validEntries) {
    if (!matchedEntryNames.has(entry.name)) {
      errors.push(
        `cycle-exception: remove or shrink stale exception "${entry.name}" in ${entry.root}`,
      );
    }
    checkAgainstBaseline(entry, baselineDoc, errors);
  }
  return errors;
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" });
}

function readGitBlobs(ref, paths) {
  if (paths.length === 0) return new Map();
  const input = `${paths.map((path) => `${ref}:${path}`).join("\n")}\n`;
  const raw = execFileSync("git", ["cat-file", "--batch"], {
    input,
    maxBuffer: 64 * 1024 * 1024,
  });
  const sources = new Map();
  let offset = 0;
  for (const path of paths) {
    const newline = raw.indexOf(10, offset);
    const header = raw.subarray(offset, newline).toString("utf8");
    const size = Number(header.split(" ")[2]);
    const bodyStart = newline + 1;
    const bodyEnd = bodyStart + size;
    sources.set(path, raw.subarray(bodyStart, bodyEnd).toString("utf8"));
    offset = bodyEnd + 1;
  }
  return sources;
}

export function loadTrackedSources(ref) {
  const args = ref
    ? ["ls-tree", "-r", "--name-only", "-z", ref, "--", ...SOURCE_SCOPES]
    : ["ls-files", "-z", "--", ...SOURCE_SCOPES];
  const paths = git(...args)
    .split("\0")
    .filter(
      (path) =>
        Boolean(path) && SOURCE_FILE.test(path) && !DECLARATION_FILE.test(path),
    );
  if (ref) return readGitBlobs(ref, paths);
  const sources = new Map();
  for (const path of paths) {
    if (existsSync(path)) sources.set(path, readFileSync(path, "utf8"));
  }
  return sources;
}

function loadBaselineExceptions(base) {
  const existsInBase = git(
    "ls-tree",
    "--name-only",
    base,
    "--",
    EXCEPTION_PATH,
  ).trim();
  if (existsInBase) {
    return JSON.parse(git("show", `${base}:${EXCEPTION_PATH}`));
  }
  const baseReport = collectDependencyReport(loadTrackedSources(base));
  return { unrecordedBase: true, cycles: baseReport.cycles };
}

function main(args) {
  if (args.length && (args.length !== 2 || args[0] !== "--base")) {
    throw new Error(
      "Usage: node scripts/check-dependencies.mjs [--base <ref>]",
    );
  }
  const base = git(
    "rev-parse",
    "--verify",
    "--end-of-options",
    `${args[1] ?? "HEAD"}^{commit}`,
  ).trim();
  const report = collectDependencyReport(loadTrackedSources());
  const exceptions = JSON.parse(readFileSync(EXCEPTION_PATH, "utf8"));
  const baseline = loadBaselineExceptions(base);
  const errors = validateDependencyExceptions(report, exceptions, baseline);

  if (errors.length > 0) {
    for (const error of errors) console.error(`✗ ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(
    `Dependency and cycle checks passed (${report.cycles.length} grandfathered cycle(s), 0 layer violations).`,
  );
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
