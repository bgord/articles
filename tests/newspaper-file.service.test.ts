import { describe, expect, test } from "bun:test";
import * as Newspapers from "+newspapers";
import * as mocks from "./mocks";

describe("NewspaperFile", () => {
  test("happy path", async () => {
    const file = new Newspapers.Services.NewspaperFile(
      [mocks.readableArticle, mocks.anotherReadableArticle],
      mocks.T0,
    );

    const result = await file.create();

    expect(result).toEqual(mocks.newspaperFileHtml);
  });

  test("filename", () => {
    const file = new Newspapers.Services.NewspaperFile([mocks.readableArticle], mocks.T0);

    const result = file.filename.get();

    expect(result).toEqual(mocks.newspaperFileFilename);
  });
});
