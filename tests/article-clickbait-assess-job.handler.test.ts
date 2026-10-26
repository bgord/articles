import { describe, expect, spyOn, test } from "bun:test";
import * as Assessments from "+assessments";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("ArticleClickbaitAssessJobHandler", async () => {
  const di = await bootstrap();

  const handler = Assessments.JobHandlers.ArticleClickbaitAssessJobHandler({
    GetArticleContentOHQ: di.Adapters.Articles.GetArticleContentQuery,
    ClickbaitAssessor: di.Adapters.Assessments.ClickbaitAssessor,
    ArticleClickbaitRepository: di.Adapters.Assessments.ArticleClickbaitRepository,
  });

  test("article missing", async () => {
    using _ = spyOn(di.Adapters.Articles.GetArticleContentQuery, "execute").mockResolvedValue(null);
    using assess = spyOn(di.Adapters.Assessments.ClickbaitAssessor, "assess");

    await handler(mocks.GenericArticleClickbaitAssessJob);

    expect(assess).not.toHaveBeenCalled();
  });

  test("article without title", async () => {
    using _ = spyOn(di.Adapters.Articles.GetArticleContentQuery, "execute").mockResolvedValue(
      mocks.articleContentWithoutTitle,
    );
    using assess = spyOn(di.Adapters.Assessments.ClickbaitAssessor, "assess");

    await handler(mocks.GenericArticleClickbaitAssessJob);

    expect(assess).not.toHaveBeenCalled();
  });

  test("assessor unavailable", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleContentQuery, "execute"))
      .mockResolvedValue(mocks.articleContent);
    spies.use(spyOn(di.Adapters.Assessments.ClickbaitAssessor, "assess")).mockResolvedValue(null);
    const save = spies.use(spyOn(di.Adapters.Assessments.ArticleClickbaitRepository, "save"));

    await handler(mocks.GenericArticleClickbaitAssessJob);

    expect(save).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleContentQuery, "execute"))
      .mockResolvedValue(mocks.articleContent);
    const assess = spies
      .use(spyOn(di.Adapters.Assessments.ClickbaitAssessor, "assess"))
      .mockResolvedValue(mocks.articleClickbaitAssessment);
    const save = spies
      .use(spyOn(di.Adapters.Assessments.ArticleClickbaitRepository, "save"))
      .mockResolvedValue(undefined);

    await handler(mocks.GenericArticleClickbaitAssessJob);

    expect(assess).toHaveBeenCalledWith(mocks.articleAssessmentText);
    expect(save).toHaveBeenCalledWith({ articleId: mocks.articleId, userId: mocks.userId, clickbait: true });
  });
});
