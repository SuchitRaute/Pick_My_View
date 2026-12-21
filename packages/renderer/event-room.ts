import type { Option } from "../contracts/entertainment";
import type { Point } from "./environment";
import { roomBuilder } from "./room";
export function eventRoom(
  options: Option[],
  selected: Option[],
  width: number,
  indoor: boolean,
) {
  const { box, chair, finish } = roomBuilder();
  const height = 5.5;
  box([0, 0.7, -1.6], [width, 1.4, 3.6], "#3b354b");
  box([0, height / 2 + 1.4, -3.2], [width * 0.86, height, 0.2], "#754a86");
  for (const side of [-1, 1]) {
    box([(side * width) / 2, 3.8, -1], [0.28, 7.6, 0.28], "#737889");
    box([side * (width / 2 + 0.75), 2, -0.4], [1.05, 3.9, 0.85], "#292a36");
  }
  box([0, 7.5, -1], [width, 0.28, 0.35], "#83818e");
  for (let i = 0; i < 8; i++)
    box(
      [(i / 7 - 0.5) * width, 7.16, -0.9],
      [0.36, 0.32, 0.42],
      i % 2 ? "#ffe9a4" : "#87edff",
    );
  const back =
    Math.max(
      20,
      ...options.map((o) =>
        o.kind === "Reserved" ? o.depth : o.kind === "Standing" ? o.far : 0,
      ),
    ) + 4;
  box([0, -0.12, back / 2], [back * 2, 0.24, back + 10], "#43434e");
  if (indoor) {
    for (const side of [-1, 1])
      box([(side * back) / 1.7, 5, back / 2], [0.3, 10, back + 9], "#403f50");
    box([0, 10, back / 2], [back * 1.2, 0.2, back + 9], "#353442");
  }
  for (const o of options)
    if (o.kind === "Reserved") {
      box(
        [o.x, o.height / 2 - 0.05, o.depth],
        [0.85, o.height + 0.1, 1.35],
        "#565260",
      );
      chair(o.x, o.height, o.depth, "#704562");
      if (o.obstruction > 0.1)
        box(
          [o.x + 0.24, o.height + 0.75, o.depth - 0.75],
          [0.1, 1.5, 0.1],
          "#545c61",
        );
    } else if (o.kind === "Standing") {
      box([0, 0.42, o.near], [width, 0.065, 0.07], "#b0afb2");
    }
  return finish(
    selected.flatMap((o) =>
      o.kind === "Pass"
        ? []
        : [
            {
              label: o.label,
              approach: (o.kind === "Reserved"
                ? [
                    [
                      Math.sign(o.x || 1) * (width / 2 + 0.4),
                      o.height + 1.6,
                      o.depth + 1.8,
                    ],
                    [
                      Math.sign(o.x || 1) * (width / 2 + 0.4),
                      o.height + 1.6,
                      o.depth - 0.55,
                    ],
                    [o.x, o.height + 1.5, o.depth - 0.55],
                  ]
                : [
                    [
                      o.direction === "Side of stage" ? width * 0.7 + 0.8 : 0.8,
                      1.65,
                      o.far - 0.25,
                    ],
                    [
                      o.direction === "Side of stage" ? width * 0.7 : 0,
                      1.65,
                      (o.near + 3 * o.far) / 4,
                    ],
                  ]) as Point[],
              at: (o.kind === "Reserved"
                ? [o.x, o.height + 1.16, o.depth]
                : [
                    o.direction === "Side of stage" ? width * 0.7 : 0,
                    1.65,
                    (o.near + o.far) / 2,
                  ]) as Point,
            },
          ],
    ),
    indoor ? "#26273a" : "#47566b",
  );
}
