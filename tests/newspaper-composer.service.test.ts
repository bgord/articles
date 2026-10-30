import { describe, expect, spyOn, test } from "bun:test";
import * as Newspapers from "+newspapers";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("NewspaperComposer", async () => {
  const di = await bootstrap();
  const composer = new Newspapers.Services.NewspaperComposer({
    ArticleContentReader: di.Adapters.Newspapers.ArticleContentReader,
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Newspapers.ArticleContentReader, "read"))
      .mockResolvedValueOnce(mocks.readableArticle)
      .mockResolvedValueOnce(mocks.anotherReadableArticle);

    const composition = await composer.compose(mocks.newspaperToSend.articles, mocks.T0);

    expect(composition).toEqual(mocks.newspaperComposition);
  });

  test("happy path - unreadable article skipped", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Newspapers.ArticleContentReader, "read"))
      .mockResolvedValueOnce(mocks.readableArticle)
      .mockResolvedValueOnce(null);

    const composition = await composer.compose(mocks.newspaperToSend.articles, mocks.T0);

    expect(composition).toEqual(mocks.newspaperCompositionPartial);
  });

  test("happy path - no readable articles", async () => {
    using _ = spyOn(di.Adapters.Newspapers.ArticleContentReader, "read").mockResolvedValue(null);

    const composition = await composer.compose(mocks.newspaperToSend.articles, mocks.T0);

    expect(composition).toEqual(mocks.newspaperCompositionEmpty);
  });
});
