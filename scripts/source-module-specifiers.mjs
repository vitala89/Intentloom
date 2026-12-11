import { LanguageVariant, SyntaxKind } from "typescript/unstable/ast";
import { createScanner } from "typescript/unstable/ast/scanner";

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

export function scannedTokens(source, filePath) {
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
        text:
          kind === SyntaxKind.StringLiteral ||
          kind === SyntaxKind.NoSubstitutionTemplateLiteral ||
          kind === SyntaxKind.Identifier
            ? scanner.getTokenValue()
            : scanner.getTokenText(),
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
  return moduleSpecifiers(scannedTokens(source, filePath));
}

export function moduleSpecifiers(tokens) {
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
