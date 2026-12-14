import { createElement } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Score, Price, SeatButton } from "../packages/ui/content";
import { Field } from "../packages/ui/controls";
test("price, unknown score and unavailable seat provide textual evidence", () => {
  assert.match(
    render(createElement(Price, { amountMinor: 123456 })),
    /1,234.56/,
  );
  assert.match(
    render(createElement(Score, { value: null })),
    /Visibility unknown/,
  );
  assert.match(
    render(
      createElement(SeatButton, {
        label: "A2",
        available: false,
        selected: false,
        onSelect: () => {},
        children: "A2",
      }),
    ),
    /A2 · unavailable/,
  );
});
test("validation message is linked to its field", () => {
  const html = render(
    createElement(Field, { label: "Email", error: "Check your email" }),
  );
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /aria-describedby=/);
  assert.match(html, /role="alert"/);
});
