import {
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
} from "@nestjs/common";
import { describe, expect, it } from "vitest";
import { S3_PUBLIC_URL } from "../config/env";
import { checkImage, imageKey, MAX_IMAGE_BYTES, publicUrl } from "./storage";

describe("checkImage", () => {
  it("accepts jpeg, png and webp, and gives their extension", () => {
    expect(checkImage("image/jpeg", 1000)).toBe("jpg");
    expect(checkImage("image/png", 1000)).toBe("png");
    expect(checkImage("image/webp", MAX_IMAGE_BYTES)).toBe("webp");
  });

  it("rejects anything that is not an allowed image", () => {
    for (const type of ["image/svg+xml", "image/gif", "text/html", ""]) {
      expect(() => checkImage(type, 1000)).toThrow(
        UnsupportedMediaTypeException,
      );
    }
  });

  it("rejects files over the size limit", () => {
    expect(() => checkImage("image/png", MAX_IMAGE_BYTES + 1)).toThrow(
      PayloadTooLargeException,
    );
  });
});

describe("imageKey", () => {
  it("builds <folder>/<uuid>.<ext>", () => {
    expect(imageKey("members", "webp")).toMatch(
      /^members\/[0-9a-f-]{36}\.webp$/,
    );
    expect(imageKey("events/covers", "jpg")).toMatch(
      /^events\/covers\/[0-9a-f-]{36}\.jpg$/,
    );
  });

  it("never repeats a key", () => {
    expect(imageKey("members", "png")).not.toBe(imageKey("members", "png"));
  });

  it("refuses folders that could escape or break the key", () => {
    for (const folder of [
      "",
      "../x",
      "/members",
      "members/",
      "Members",
      "a b",
    ]) {
      expect(() => imageKey(folder, "png")).toThrow();
    }
  });
});

describe("publicUrl", () => {
  // Compared with S3_PUBLIC_URL itself, so a local .env doesn't break it.
  it("appends the key to S3_PUBLIC_URL with a single slash", () => {
    const url = publicUrl("members/a.png");
    expect(url).toBe(`${S3_PUBLIC_URL.replace(/\/+$/, "")}/members/a.png`);
    expect(url).not.toMatch(/[^:]\/\//);
  });
});
