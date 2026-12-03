import { describe, expect, it } from "vitest";
import { toWebUrl } from "./url";

describe("toWebUrl", () => {
  it("normalizes http and https URLs regardless of their casing or whitespace", () => {
    expect(toWebUrl("https://github.com/acmfeup")).toBe(
      "https://github.com/acmfeup",
    );
    expect(toWebUrl("Https://github.com/x")).toBe("https://github.com/x");
    expect(toWebUrl("  HTTP://Example.COM/path  ")).toBe(
      "http://example.com/path",
    );
  });

  it("prepends https:// to bare domains", () => {
    expect(toWebUrl("afonsolima.dev")).toBe("https://afonsolima.dev/");
    expect(toWebUrl("github.com/acmfeup.png")).toBe(
      "https://github.com/acmfeup.png",
    );
  });

  it("rejects non-web schemes", () => {
    expect(toWebUrl("ftp://x.com")).toBeNull();
    expect(toWebUrl("javascript:alert(1)")).toBeNull();
    expect(toWebUrl("data:text/html,hi")).toBeNull();
    expect(toWebUrl("mailto:test@example.com")).toBeNull();
  });

  it("rejects empty values and invalid hostnames", () => {
    expect(toWebUrl("")).toBeNull();
    expect(toWebUrl("   ")).toBeNull();
    expect(toWebUrl("foo")).toBeNull();
    expect(toWebUrl("https://foo")).toBeNull();
    expect(toWebUrl(".com")).toBeNull();
    expect(toWebUrl("foo.")).toBeNull();
    expect(toWebUrl("a..b")).toBeNull();
    expect(toWebUrl("//example.com")).toBeNull();
  });
});
