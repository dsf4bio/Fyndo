import { expect, it } from "vitest";
import { MAX_SAVED, parseList, toggleSaved } from "./saved-list";

const id = (number: number) => `B${String(number).padStart(9, "0")}`;

it("ignores damaged or foreign content", () => {
  expect(parseList("")).toEqual([]);
  expect(parseList("{broken")).toEqual([]);
  expect(parseList('{"a":1}')).toEqual([]);
  expect(parseList(JSON.stringify([id(1), 7, "<script>", id(1), id(2)]))).toEqual([id(1), id(2)]);
});

it("adds, removes, and refuses when full instead of dropping a product", () => {
  expect(toggleSaved([id(1)], id(2))).toEqual([id(2), id(1)]);
  expect(toggleSaved([id(2), id(1)], id(2))).toEqual([id(1)]);
  const full = Array.from({ length: MAX_SAVED }, (_, index) => id(index));
  expect(toggleSaved(full, id(99))).toBeNull();
  expect(toggleSaved(full, id(0))).toHaveLength(MAX_SAVED - 1);
});
