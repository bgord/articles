import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

const schema = v.pipe(v.string(), v.minLength(1));

describe("TextClip", () => {
  test("within the limit", () => {
    expect(Articles.Services.TextClip.to(schema, "abc", 3)).toEqual("abc");
  });

  test("over the limit", () => {
    expect(Articles.Services.TextClip.to(schema, "abcd", 3)).toEqual("abc");
  });

  test("whitespace", () => {
    expect(Articles.Services.TextClip.to(schema, " a \n b ", 3)).toEqual("a b");
  });

  test("invalid", () => {
    expect(Articles.Services.TextClip.to(schema, "  ", 3)).toEqual(undefined);
  });

  test("missing", () => {
    expect(Articles.Services.TextClip.to(schema, undefined, 3)).toEqual(undefined);
  });
});
