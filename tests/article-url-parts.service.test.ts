import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleUrlParts", () => {
  test("happy path - www and query", () => {
    const result = Articles.Services.ArticleUrlParts.from(mocks.articleUrlWithWww);

    expect(result).toEqual(mocks.articleUrlWithWwwParts);
  });

  test("happy path - subdomain", () => {
    const result = Articles.Services.ArticleUrlParts.from(mocks.articleUrlSubdomain);

    expect(result).toEqual(mocks.articleUrlSubdomainParts);
  });
});
