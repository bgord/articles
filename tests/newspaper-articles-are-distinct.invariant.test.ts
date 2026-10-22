import { describe, expect, test } from "bun:test";
import * as Newspapers from "+newspapers";
import * as mocks from "./mocks";

describe("NewspaperArticlesAreDistinct", () => {
  test("passes - distinct", () => {
    const config = { articleIds: [mocks.articleId, mocks.anotherArticleId] };

    expect(Newspapers.Invariants.NewspaperArticlesAreDistinct.passes(config)).toEqual(true);
  });

  test("passes - empty", () => {
    const config = { articleIds: [] };

    expect(Newspapers.Invariants.NewspaperArticlesAreDistinct.passes(config)).toEqual(true);
  });

  test("fails - duplicates", () => {
    const config = { articleIds: [mocks.articleId, mocks.anotherArticleId, mocks.articleId] };

    expect(Newspapers.Invariants.NewspaperArticlesAreDistinct.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = { articleIds: [mocks.articleId, mocks.articleId] };

    expect(() => Newspapers.Invariants.NewspaperArticlesAreDistinct.enforce(config)).toThrow(
      Newspapers.Invariants.NewspaperArticlesAreDistinct.error,
    );
  });
});
