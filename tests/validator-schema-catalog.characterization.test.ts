import { readdirSync, readFileSync } from "node:fs";
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  unlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  createArtifactValidator,
  SchemaCatalogError,
} from "@intentloom/validator";

const bundledSchemas = resolve("catalog/schemas");
const firstSchemaFile = "aif-config.schema.json";
const secondSchemaFile = "manifest-lock.schema.json";
const schemaFileOrder = [
  firstSchemaFile,
  secondSchemaFile,
  "source-map.schema.json",
  "feature-brief.schema.json",
  "context-pack.schema.json",
  "change-request.schema.json",
  "technical-debt.schema.json",
  "agent-skill.schema.json",
  "extension-manifest.schema.json",
  "extension-lock.schema.json",
] as const;
const catalogRoots: string[] = [];

afterEach(async () => {
  await Promise.all(
    catalogRoots
      .splice(0)
      .map((root) => rm(root, { recursive: true, force: true })),
  );
});

async function copyCatalog(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "aif-schema-catalog-"));
  catalogRoots.push(root);
  await cp(bundledSchemas, root, { recursive: true });
  return root;
}

async function catalogError(
  mutate: (root: string) => Promise<void>,
): Promise<SchemaCatalogError> {
  const root = await copyCatalog();
  await mutate(root);
  try {
    await createArtifactValidator(root);
  } catch (error) {
    if (error instanceof SchemaCatalogError) return error;
    throw error;
  }
  throw new Error("expected schema catalog rejection");
}

function expectCatalogError(
  error: SchemaCatalogError,
  code: SchemaCatalogError["code"],
  schemaFile: string,
): void {
  expect(error).toMatchObject({
    name: "Error",
    code,
    schemaFile,
    message: code,
  });
}

async function patchSchema(
  root: string,
  schemaFile: string,
  patch: (schema: Record<string, unknown>) => void,
): Promise<void> {
  const path = join(root, schemaFile);
  const schema = JSON.parse(await readFile(path, "utf8")) as Record<
    string,
    unknown
  >;
  patch(schema);
  await writeFile(path, JSON.stringify(schema), "utf8");
}

function validatorSources(): string {
  const files: string[] = [];
  const visit = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.name.endsWith(".ts")) files.push(path);
    }
  };
  visit("packages/validator/src");
  return files.map((path) => readFileSync(path, "utf8")).join("\n");
}

describe("schema catalog characterization", () => {
  it("compiles the bundled local catalog", async () => {
    await expect(
      createArtifactValidator(bundledSchemas),
    ).resolves.toBeDefined();
  });

  it("locks missing, unreadable, and malformed schema files as schema-catalog-invalid", async () => {
    expectCatalogError(
      await catalogError((root) => unlink(join(root, firstSchemaFile))),
      "schema-catalog-invalid",
      firstSchemaFile,
    );
    expectCatalogError(
      await catalogError((root) =>
        unlink(join(root, "extension-lock.schema.json")),
      ),
      "schema-catalog-invalid",
      "extension-lock.schema.json",
    );
    expectCatalogError(
      await catalogError((root) =>
        writeFile(join(root, firstSchemaFile), "{not-json", "utf8"),
      ),
      "schema-catalog-invalid",
      firstSchemaFile,
    );
    expectCatalogError(
      await catalogError((root) =>
        writeFile(join(root, secondSchemaFile), "", "utf8"),
      ),
      "schema-catalog-invalid",
      secondSchemaFile,
    );
    expectCatalogError(
      await catalogError(async (root) => {
        await unlink(join(root, "context-pack.schema.json"));
        await mkdir(join(root, "context-pack.schema.json"));
      }),
      "schema-catalog-invalid",
      "context-pack.schema.json",
    );
    await expect(
      createArtifactValidator("/tmp/does-not-exist-schema-root"),
    ).rejects.toMatchObject({
      name: "Error",
      code: "schema-catalog-invalid",
      schemaFile: firstSchemaFile,
      message: "schema-catalog-invalid",
    });
  });

  it("locks non-local schema references as schema-reference-not-local", async () => {
    const remote = await catalogError((root) =>
      patchSchema(root, firstSchemaFile, (schema) => {
        (schema.properties as Record<string, unknown>).profile = {
          $ref: "https://example.com/schema.json",
        };
      }),
    );
    expect(remote).toMatchObject({
      code: "schema-reference-not-local",
      schemaFile: firstSchemaFile,
      message: "schema-reference-not-local",
    });
    expectCatalogError(remote, "schema-reference-not-local", firstSchemaFile);
    expectCatalogError(
      await catalogError((root) =>
        patchSchema(root, "source-map.schema.json", (schema) => {
          (schema.properties as Record<string, unknown>).schemaVersion = {
            $ref: "other.json",
          };
        }),
      ),
      "schema-reference-not-local",
      "source-map.schema.json",
    );
    expectCatalogError(
      await catalogError((root) =>
        patchSchema(root, "feature-brief.schema.json", (schema) => {
          const defs =
            (schema.$defs as Record<string, unknown> | undefined) ?? {};
          defs.nested = { $ref: "http://evil.example/x" };
          schema.$defs = defs;
        }),
      ),
      "schema-reference-not-local",
      "feature-brief.schema.json",
    );
    expectCatalogError(
      await catalogError((root) =>
        patchSchema(root, firstSchemaFile, (schema) => {
          (schema.properties as Record<string, unknown>).profile = {
            $ref: "#/$defs/missing",
          };
        }),
      ),
      "schema-catalog-invalid",
      firstSchemaFile,
    );
  });

  it("locks catalog rejection precedence by schema file order", async () => {
    expect([...schemaFileOrder]).toEqual([
      "aif-config.schema.json",
      "manifest-lock.schema.json",
      "source-map.schema.json",
      "feature-brief.schema.json",
      "context-pack.schema.json",
      "change-request.schema.json",
      "technical-debt.schema.json",
      "agent-skill.schema.json",
      "extension-manifest.schema.json",
      "extension-lock.schema.json",
    ]);
    expectCatalogError(
      await catalogError(async (root) => {
        await unlink(join(root, firstSchemaFile));
        await writeFile(join(root, secondSchemaFile), "{bad", "utf8");
      }),
      "schema-catalog-invalid",
      firstSchemaFile,
    );
    expectCatalogError(
      await catalogError(async (root) => {
        await writeFile(join(root, firstSchemaFile), "{bad", "utf8");
        await unlink(join(root, secondSchemaFile));
      }),
      "schema-catalog-invalid",
      firstSchemaFile,
    );
    expectCatalogError(
      await catalogError(async (root) => {
        await writeFile(join(root, firstSchemaFile), "{bad", "utf8");
        await patchSchema(root, secondSchemaFile, (schema) => {
          const properties = schema.properties as Record<string, unknown>;
          const first = Object.keys(properties)[0];
          if (first) properties[first] = { $ref: "https://example.com/x.json" };
        });
      }),
      "schema-catalog-invalid",
      firstSchemaFile,
    );
    expectCatalogError(
      await catalogError(async (root) => {
        await patchSchema(root, firstSchemaFile, (schema) => {
          (schema.properties as Record<string, unknown>).profile = {
            $ref: "https://example.com/schema.json",
          };
        });
        await writeFile(join(root, secondSchemaFile), "{bad", "utf8");
      }),
      "schema-reference-not-local",
      firstSchemaFile,
    );
  });

  it("keeps schema-catalog-missing declared and unused", async () => {
    expectCatalogError(
      new SchemaCatalogError("schema-catalog-missing", firstSchemaFile),
      "schema-catalog-missing",
      firstSchemaFile,
    );
    const sources = validatorSources();
    expect(sources).toContain('"schema-catalog-missing"');
    expect(sources).not.toMatch(
      /throw new SchemaCatalogError\(\s*"schema-catalog-missing"/u,
    );
    expectCatalogError(
      await catalogError((root) => unlink(join(root, firstSchemaFile))),
      "schema-catalog-invalid",
      firstSchemaFile,
    );
  });
});
