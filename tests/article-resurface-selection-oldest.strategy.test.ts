import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleResurfaceSelectionOldestStrategy", () => {
  const strategy = new Articles.Services.ArticleResurfaceSelectionOldestStrategy();

  test("happy path", () => {
    const selected = strategy.select([
      mocks.articleResurfaceCandidate2024,
      mocks.articleResurfaceCandidate2022,
      mocks.articleResurfaceCandidate2025,
      mocks.articleResurfaceCandidate2023,
    ]);

    expect(selected).toEqual([
      mocks.articleResurfaceCandidate2022,
      mocks.articleResurfaceCandidate2023,
      mocks.articleResurfaceCandidate2024,
    ]);
  });

  test("happy path - under the limit", () => {
    const selected = strategy.select([
      mocks.articleResurfaceCandidate2025,
      mocks.articleResurfaceCandidate2024,
    ]);

    expect(selected).toEqual([mocks.articleResurfaceCandidate2024, mocks.articleResurfaceCandidate2025]);
  });
});
