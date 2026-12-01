import { randomBytes, scrypt } from "node:crypto";

import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "./password";

describe("passwords", () => {
  it("accepts the right password and refuses a wrong one", async () => {
    const hash = await hashPassword("a long enough password");
    expect(await verifyPassword("a long enough password", hash)).toBe(true);
    expect(await verifyPassword("a long enough passworD", hash)).toBe(false);
    expect(await verifyPassword("", hash)).toBe(false);
  });

  it("never stores the password and salts every hash differently", async () => {
    const first = await hashPassword("same password here");
    const second = await hashPassword("same password here");
    expect(first).not.toContain("same password here");
    expect(first).not.toBe(second);
    expect(first.startsWith("scrypt$")).toBe(true);
  });

  it("refuses everything when there is no stored hash, so an unknown email takes the same path", async () => {
    expect(await verifyPassword("anything", null)).toBe(false);
  });

  it("refuses a malformed stored hash instead of throwing", async () => {
    expect(await verifyPassword("x", "not-a-hash")).toBe(false);
    expect(await verifyPassword("x", "bcrypt$abc$def")).toBe(false);
  });

  it("reads the format the create-user script writes", async () => {
    const salt = randomBytes(16);
    const key = await new Promise<Buffer>((resolve, reject) =>
      scrypt("script password", salt, 64, (error, derived) => (error ? reject(error) : resolve(derived))),
    );
    const stored = `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
    expect(await verifyPassword("script password", stored)).toBe(true);
  });
});
