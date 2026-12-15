import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import Loading from "../apps/web/app/(platform)/movies/loading";
import MoviesError from "../apps/web/app/(platform)/movies/error";
import { readDemo } from "../apps/web/features/platform/demo";
test("movie loading and retry boundaries provide accessible feedback and a local recovery destination", () => {
  assert.match(renderToStaticMarkup(createElement(Loading)), /role="status"/);
  const html = renderToStaticMarkup(
    createElement(MoviesError, { reset: () => {} }),
  );
  assert.match(html, /role="alert"/);
  assert.match(html, /Try again/);
  assert.match(html, /href="\/movies"/);
});
test("guest favorites restore known films and discard unrelated saved keys", () => {
  const saved = [
    "film-harbour-after-dark",
    "film-unknown",
    "wankhede",
    "film-harbour-after-dark",
  ];
  assert.deepEqual(readDemo(JSON.stringify({ member: false, saved })).saved, [
    "film-harbour-after-dark",
    "wankhede",
  ]);
});
