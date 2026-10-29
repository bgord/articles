// cSpell:ignore unscored clickbaits
import { describe, expect, spyOn, test } from "bun:test";
import * as Assessments from "+assessments";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("ArticleAssessmentsReader", async () => {
  const di = await bootstrap();
  const reader = new Assessments.Services.ArticleAssessmentsReader(di.Adapters.Assessments);

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(
        mocks.articleInterests,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(
        mocks.articleClickbaits,
      ),
    );

    const assessments = await reader.read(mocks.userId, [mocks.articleId]);

    expect(assessments.for(mocks.articleId)).toEqual(mocks.articleAssessments);
  });

  test("happy path - missing", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(new Map()),
    );

    const assessments = await reader.read(mocks.userId, [mocks.articleId]);

    expect(assessments.for(mocks.articleId)).toEqual({
      interest: null,
      band: Assessments.VO.InterestBandEnum.unscored,
      clickbait: null,
    });
  });
});
