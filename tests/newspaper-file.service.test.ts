import { describe, expect, test } from "bun:test";
import * as Newspapers from "+newspapers";
import * as mocks from "./mocks";

describe("NewspaperFile", () => {
  test("happy path", () => {
    const file = new Newspapers.Services.NewspaperFile(
      [mocks.readableArticle, mocks.anotherReadableArticle],
      mocks.T0,
    );

    expect(file.compose()).toEqual(mocks.newspaperFileHtml);
  });
});
