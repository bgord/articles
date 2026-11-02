import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Sources from "+sources";

describe("SourceHost", () => {
  test("happy path", () => {
    expect(v.safeParse(Sources.VO.SourceHost, "example.com").success).toEqual(true);
  });

  test("happy path - localhost", () => {
    expect(v.safeParse(Sources.VO.SourceHost, "localhost").success).toEqual(true);
  });

  test("happy path - lowercased", () => {
    expect(v.parse(Sources.VO.SourceHost, "Example.COM")).toEqual(
      v.parse(Sources.VO.SourceHost, "example.com"),
    );
  });

  test("happy path - www stripped", () => {
    expect(v.parse(Sources.VO.SourceHost, "www.example.com")).toEqual(
      v.parse(Sources.VO.SourceHost, "example.com"),
    );
  });

  test("happy path - inner www kept", () => {
    expect(v.parse(Sources.VO.SourceHost, "blog.www.example.com")).toEqual(
      "blog.www.example.com" as Sources.VO.SourceHostType,
    );
  });

  test("happy path - max length", () => {
    expect(v.safeParse(Sources.VO.SourceHost, `${"a".repeat(249)}.com`).success).toEqual(true);
  });

  test("rejects non-string", () => {
    expect(() => v.parse(Sources.VO.SourceHost, null)).toThrow("source.host.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Sources.VO.SourceHost, "")).toThrow("source.host.invalid");
  });

  test("rejects empty - www only", () => {
    expect(() => v.parse(Sources.VO.SourceHost, "www.")).toThrow("source.host.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Sources.VO.SourceHost, `${"a".repeat(250)}.com`)).toThrow("source.host.invalid");
  });
});
