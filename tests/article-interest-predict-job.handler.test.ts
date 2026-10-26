import { describe, expect, spyOn, test } from "bun:test";
import * as Assessments from "+assessments";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("ArticleInterestPredictJobHandler", async () => {
  const di = await bootstrap();

  const handler = Assessments.JobHandlers.ArticleInterestPredictJobHandler({
    GetArticleContentOHQ: di.Adapters.Articles.GetArticleContentQuery,
    InterestModel: di.Adapters.Assessments.InterestModel,
    ArticleInterestRepository: di.Adapters.Assessments.ArticleInterestRepository,
  });

  test("article missing", async () => {
    using _ = spyOn(di.Adapters.Articles.GetArticleContentQuery, "execute").mockResolvedValue(null);
    using predict = spyOn(di.Adapters.Assessments.InterestModel, "predict");

    await handler(mocks.GenericArticleInterestPredictJob);

    expect(predict).not.toHaveBeenCalled();
  });

  test("article without title", async () => {
    using _ = spyOn(di.Adapters.Articles.GetArticleContentQuery, "execute").mockResolvedValue(
      mocks.articleContentWithoutTitle,
    );
    using predict = spyOn(di.Adapters.Assessments.InterestModel, "predict");

    await handler(mocks.GenericArticleInterestPredictJob);

    expect(predict).not.toHaveBeenCalled();
  });

  test("model unavailable", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleContentQuery, "execute"))
      .mockResolvedValue(mocks.articleContent);
    spies.use(spyOn(di.Adapters.Assessments.InterestModel, "predict")).mockResolvedValue(null);
    const save = spies.use(spyOn(di.Adapters.Assessments.ArticleInterestRepository, "save"));

    await handler(mocks.GenericArticleInterestPredictJob);

    expect(save).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleContentQuery, "execute"))
      .mockResolvedValue(mocks.articleContent);
    const predict = spies
      .use(spyOn(di.Adapters.Assessments.InterestModel, "predict"))
      .mockResolvedValue(mocks.articleInterestPrediction);
    const save = spies
      .use(spyOn(di.Adapters.Assessments.ArticleInterestRepository, "save"))
      .mockResolvedValue(undefined);

    await handler(mocks.GenericArticleInterestPredictJob);

    expect(predict).toHaveBeenCalledWith(mocks.userId, mocks.articleAssessmentText);
    expect(save).toHaveBeenCalledWith({
      articleId: mocks.articleId,
      userId: mocks.userId,
      probability: mocks.articleInterest,
      modelVersion: mocks.interestModelVersion,
    });
  });
});
