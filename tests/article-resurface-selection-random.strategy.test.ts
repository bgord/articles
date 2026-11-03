import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleResurfaceSelectionRandomStrategy", () => {
  const randomness = new bg.RandomnessMathStrategy();
  const strategy = new Articles.Services.ArticleResurfaceSelectionRandomStrategy(randomness);

  test("happy path", () => {
    using _ = spyOn(randomness, "next")
      .mockReturnValueOnce(0.9)
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.3);

    const selected = strategy.select([
      mocks.articleResurfaceCandidate2025,
      mocks.articleResurfaceCandidate2024,
      mocks.articleResurfaceCandidate2023,
      mocks.articleResurfaceCandidate2022,
    ]);

    expect(selected).toEqual([
      mocks.articleResurfaceCandidate2024,
      mocks.articleResurfaceCandidate2022,
      mocks.articleResurfaceCandidate2023,
    ]);
  });

  test("happy path - under the limit", () => {
    using _ = spyOn(randomness, "next").mockReturnValueOnce(0.9).mockReturnValueOnce(0.1);

    const selected = strategy.select([mocks.articleResurfaceCandidate2025, mocks.articleResurfaceCandidate2024]);

    expect(selected).toEqual([mocks.articleResurfaceCandidate2024, mocks.articleResurfaceCandidate2025]);
  });

  test("happy path - empty", () => {
    expect(strategy.select([])).toEqual([]);
  });
});
