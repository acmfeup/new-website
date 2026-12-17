import { expect, test } from "vitest";
import { getInitials } from "./initials";

test("always uses a letter for each initial", () => {
  expect(getInitials("Editor (dev)")).toBe("ED");
});
