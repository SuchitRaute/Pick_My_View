import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { test } from "node:test";
import assert from "node:assert/strict";
import { StandMap } from "../apps/web/features/cricket/StandMap";
import { stands } from "../packages/cricket/model";
test("2D stand controls expose one selected stand and every stand by name", () => {
  const html = renderToStaticMarkup(
    createElement(StandMap, { stand: 2, onStand: () => {} }),
  );
  assert.equal(html.match(/aria-pressed="true"/g)?.length, 1);
  assert.equal(html.match(/<button/g)?.length, stands.length);
  for (const name of stands) assert.ok(html.includes(">" + name + "</button>"));
});
