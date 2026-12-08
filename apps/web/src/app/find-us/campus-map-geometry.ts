export const initialView = { x: 100, y: -15 };
export const campusWidth = 430;
export const campusHeight = 558;
export const mapWidth = 580;
export const campusFocusOutline =
  "M54 138 C88 138 127 150 149 150 C194 152 230 142 248 121 C265 105 265 91 277 71 " +
  "C286 57 296 43 307 37 C322 28 353 22 380 13 C406 4 424 -4 444 -3 C469 -4 501 -3 519 2 " +
  "C538 10 552 28 564 53 C572 71 580 79 588 104 C594 128 605 153 605 176 C607 205 603 247 601 285 " +
  "C600 310 598 331 585 364 C572 389 566 415 553 436 C545 451 526 462 511 480 C501 489 489 497 475 502 " +
  "C453 511 433 519 407 529 C382 538 348 538 325 544 C306 550 288 551 270 547 C239 543 210 531 181 518 " +
  "C163 510 142 501 129 492 C120 484 118 479 119 463 C118 438 120 413 122 388 C126 364 115 355 109 342 " +
  "C105 332 100 327 89 324 C71 318 51 312 35 304 C23 298 21 291 12 282 C12 271 11 265 15 250 " +
  "C22 213 40 178 54 138 Z";

export type MapPoint = { x: number; y: number };

function restrictAxis(
  position: number,
  start: number,
  size: number,
  visibleSize: number,
) {
  if (visibleSize >= size) {
    return start + (size - visibleSize) / 2;
  }
  return Math.max(start, Math.min(position, start + size - visibleSize));
}

export function restrictView(
  x: number,
  y: number,
  width: number,
  height: number,
) {
  return {
    x: restrictAxis(
      x,
      initialView.x - (mapWidth - campusWidth) / 2,
      mapWidth,
      width,
    ),
    y: restrictAxis(y, initialView.y, campusHeight, height),
  };
}
