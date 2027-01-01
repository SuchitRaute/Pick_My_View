import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import test from "node:test";
import ts from "typescript";
import api from "../apps/api/src/platform/openapi.json";
import type { DiscoveryPage } from "../packages/contracts/discovery";

// AT-N07. Shared contracts must remain usable without either application.
function checkImports(path: string, source: string) {
  const imports = ts.preProcessFile(source, true, true).importedFiles;
  for (const { fileName } of imports) {
    const target = resolve(
      fileName.startsWith(".") ? dirname(path) : ".",
      fileName,
    );
    assert(
      !target.startsWith(resolve("apps") + sep),
      "Contract imports an application",
    );
  }
}

test("shared contracts reject dependencies on application implementations", () => {
  const dir = "packages/contracts";
  for (const file of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".ts")) continue;
    const path = resolve(dir, file);
    checkImports(path, readFileSync(path, "utf8"));
  }
  const fixture = dir + "/fixture.ts";
  checkImports(fixture, 'export type { DiscoveryPage } from "./discovery";');
  assert.throws(
    () => checkImports(fixture, 'import "../../apps/api/src/main";'),
    /imports an application/,
  );
});

const supported = {
  source: { type: "string", enum: ["demo"] },
  asOf: { type: "string", format: "date-time" },
  total: { type: "integer", minimum: 0 },
  items: {
    type: "array",
    items: { $ref: "#/components/schemas/DiscoveryItem" },
  },
  nextCursor: { type: ["string", "null"] },
  scope: { type: "string" },
  member: { type: "boolean" },
} satisfies Record<keyof DiscoveryPage, unknown>;

test("discovery response preserves required fields and accepts optional additions", () => {
  const schema = api.components.schemas.DiscoveryPage;
  const check = (candidate: typeof schema) => {
    assert.equal(candidate.type, "object");
    for (const key of Object.keys(supported) as (keyof typeof supported)[]) {
      assert(candidate.required.includes(key), "Missing required field " + key);
      assert.deepEqual(candidate.properties[key], supported[key]);
    }
  };
  check(schema);
  const additive = {
    ...schema,
    properties: { ...schema.properties, hint: { type: "string" } },
  };
  check(additive);
  const broken = structuredClone(schema);
  broken.properties.total.type = "string";
  assert.throws(() => check(broken), assert.AssertionError);
  assert.throws(
    () =>
      check({
        ...schema,
        required: schema.required.filter((key) => key !== "scope"),
      }),
    /Missing required field/,
  );
});
