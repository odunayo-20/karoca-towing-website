import { describe, expect, it } from "vitest";

import { parsePrice } from "./action-result";

describe("parsePrice", () => {
  it("turns euro text into cents", () => {
    expect(parsePrice("125")).toBe(12500);
    expect(parsePrice("125.5")).toBe(12550);
    expect(parsePrice("125,50")).toBe(12550);
    expect(parsePrice(" 0,99 ")).toBe(99);
  });

  it("treats empty text as no price", () => {
    expect(parsePrice("")).toBeNull();
    expect(parsePrice("   ")).toBeNull();
  });

  it("refuses anything that is not a plain amount", () => {
    for (const bad of ["-5", "abc", "1.234", "1,2,3", "12e3", "1000000", "€5"]) {
      expect(parsePrice(bad), bad).toBeUndefined();
    }
  });
});
