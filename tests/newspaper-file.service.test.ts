import { describe, expect, test } from "bun:test";
import * as Newspapers from "+newspapers";
import * as mocks from "./mocks";

describe("NewspaperFile", () => {
  test("happy path", async () => {
    const file = new Newspapers.Services.NewspaperFile(
      [mocks.newspaperFileArticle, mocks.anotherNewspaperFileArticle],
      mocks.T0,
    );

    const result = await file.create();

    expect(result).toEqual(mocks.newspaperFileHtml);
  });

  test("happy path - without reading time", async () => {
    const file = new Newspapers.Services.NewspaperFile(
      [mocks.newspaperFileArticle, mocks.anotherNewspaperFileArticleWithoutReadingTime],
      mocks.T0,
    );

    const result = await file.create();

    expect(result).toEqual(mocks.newspaperFileHtmlWithoutReadingTime);
  });

  test("happy path - without total reading time", async () => {
    const file = new Newspapers.Services.NewspaperFile(
      [mocks.anotherNewspaperFileArticleWithoutReadingTime],
      mocks.T0,
    );

    const result = await file.create();

    expect(result).toEqual(mocks.newspaperFileHtmlWithoutTotalReadingTime);
  });

  test("filename", () => {
    const file = new Newspapers.Services.NewspaperFile([mocks.newspaperFileArticle], mocks.T0);

    const result = file.filename.get();

    expect(result).toEqual(mocks.newspaperFileFilename);
  });
});
