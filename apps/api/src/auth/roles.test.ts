import { describe, expect, it } from "vitest";
import { hasAllowedRole } from "./roles";

describe("hasAllowedRole", () => {
  it("accepts a listed role", () => {
    expect(hasAllowedRole("editor", ["editor", "admin"])).toBe(true);
    expect(hasAllowedRole("admin", ["editor", "admin"])).toBe(true);
  });

  it("rejects a role outside the list", () => {
    expect(hasAllowedRole("member", ["editor", "admin"])).toBe(false);
  });

  it("rejects missing and unknown roles", () => {
    expect(hasAllowedRole(undefined, ["editor"])).toBe(false);
    expect(hasAllowedRole(null, ["editor"])).toBe(false);
    expect(hasAllowedRole("owner", ["editor"])).toBe(false);
  });

  it("rejects an empty allowed list", () => {
    expect(hasAllowedRole("admin", [])).toBe(false);
  });
});
