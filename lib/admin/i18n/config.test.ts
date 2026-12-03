import { describe, expect, it } from "vitest";

import { adminDefaultLocale, adminLocales, fill, isLocale } from "./config";
import { adminMessageLoaders } from "./messages";

/** Every dotted path to a string in a nested object, for comparing two dictionaries. */
function paths(value: unknown, prefix = ""): string[] {
  if (typeof value === "string") return [prefix];
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => paths(child, prefix ? `${prefix}.${key}` : key));
  }
  return [];
}

describe("portal languages", () => {
  it("are English and Croatian only, Croatian by default", () => {
    expect([...adminLocales]).toEqual(["en", "hr"]);
    expect(adminDefaultLocale).toBe("hr");
  });

  it("refuse the other website languages, so an old cookie falls back to Croatian", () => {
    expect(isLocale("hr")).toBe(true);
    for (const other of ["de", "it", "cs", "pl", "sl", "es", "", "fr"]) expect(isLocale(other), other).toBe(false);
  });

  it("have a dictionary for each language and none for any other", () => {
    expect(Object.keys(adminMessageLoaders).sort()).toEqual([...adminLocales].sort());
  });

  it("have the same wording keys in Croatian as in English, none missing and none extra", async () => {
    const [en, hr] = await Promise.all([adminMessageLoaders.en(), adminMessageLoaders.hr()]);
    expect(paths(hr.default).sort()).toEqual(paths(en.default).sort());
  });

  it("have no empty Croatian text where English has some", async () => {
    const [en, hr] = await Promise.all([adminMessageLoaders.en(), adminMessageLoaders.hr()]);
    const lookup = (root: unknown, path: string) =>
      path.split(".").reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], root);
    const missing = paths(en.default).filter((path) => lookup(en.default, path) !== "" && lookup(hr.default, path) === "");
    expect(missing).toEqual([]);
  });
});

describe("fill", () => {
  it("puts values into {placeholders} and leaves unknown ones alone", () => {
    expect(fill("{n} min ago", { n: 5 })).toBe("5 min ago");
    expect(fill("Hello {name}, {other}", { name: "Ana" })).toBe("Hello Ana, {other}");
  });
});
