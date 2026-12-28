import { parseDocument } from "yaml";
import type { ArtifactValidationInput } from "./artifact-validation-contracts.js";

const maximumDocumentBytes = 1024 * 1024;
const maximumDocumentDepth = 64;

export class ParserFailure extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

function documentDepth(value: unknown, seen = new WeakSet<object>()): number {
  if (typeof value !== "object" || value === null) return 0;
  if (seen.has(value)) throw new ParserFailure("document-cycle");
  seen.add(value);
  const children = Array.isArray(value)
    ? value
    : Object.values(value as Record<string, unknown>);
  let depth = 1;
  for (const child of children)
    depth = Math.max(depth, 1 + documentDepth(child, seen));
  seen.delete(value);
  return depth;
}

function parseYaml(source: string): unknown {
  const document = parseDocument(source, {
    prettyErrors: false,
    schema: "core",
    strict: true,
    uniqueKeys: true,
  });
  const problem = [...document.errors, ...document.warnings][0];
  if (problem) {
    const code = String(problem.code);
    if (code === "DUPLICATE_KEY") throw new ParserFailure("yaml-duplicate-key");
    if (code.includes("TAG")) throw new ParserFailure("yaml-unsafe-tag");
    throw new ParserFailure("yaml-malformed");
  }
  return document.toJS({ maxAliasCount: 50 }) as unknown;
}

export function skillParts(source: string): {
  frontmatter: unknown;
  body: string;
} {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/u.exec(source);
  if (!match) throw new ParserFailure("skill-frontmatter-malformed");
  return { frontmatter: parseYaml(match[1]!), body: match[2]! };
}

export function safeParse(input: ArtifactValidationInput): unknown {
  if (Buffer.byteLength(input.source, "utf8") > maximumDocumentBytes)
    throw new ParserFailure("document-too-large");
  const source = input.source.replace(/^\uFEFF/u, "");
  let value: unknown;
  if (input.format === "json") {
    try {
      value = JSON.parse(source) as unknown;
    } catch {
      throw new ParserFailure("json-malformed");
    }
  } else if (input.format === "skill") value = skillParts(source).frontmatter;
  else value = parseYaml(source);
  if (documentDepth(value) > maximumDocumentDepth)
    throw new ParserFailure("document-too-deep");
  return value;
}
