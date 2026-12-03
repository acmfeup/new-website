import { describe, expect, it } from "vitest";
import { hasAllowedRole } from "./roles";

describe("hasAllowedRole", () => {
  it("allows each role to access its own level", () => {
    expect(hasAllowedRole("member", ["member"])).toBe(true);
    expect(hasAllowedRole("event_editor", ["event_editor"])).toBe(true);
    expect(hasAllowedRole("admin", ["admin"])).toBe(true);
  });

  it("allows higher roles to access lower levels", () => {
    expect(hasAllowedRole("event_editor", ["member"])).toBe(true);
    expect(hasAllowedRole("admin", ["member"])).toBe(true);
    expect(hasAllowedRole("admin", ["event_editor"])).toBe(true);
  });

  it("rejects lower roles from higher levels", () => {
    expect(hasAllowedRole("member", ["event_editor"])).toBe(false);
    expect(hasAllowedRole("member", ["admin"])).toBe(false);
    expect(hasAllowedRole("event_editor", ["admin"])).toBe(false);
  });

  it("accepts any permitted level in a list", () => {
    expect(hasAllowedRole("event_editor", ["member", "admin"])).toBe(true);
  });

  it("rejects missing and unknown roles", () => {
    expect(hasAllowedRole(undefined, ["event_editor"])).toBe(false);
    expect(hasAllowedRole(null, ["event_editor"])).toBe(false);
    expect(hasAllowedRole("owner", ["event_editor"])).toBe(false);
  });

  it("rejects an empty allowed list", () => {
    expect(hasAllowedRole("admin", [])).toBe(false);
  });
});
