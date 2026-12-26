import type * as Articles from "+articles";
import type * as Assessments from "+assessments";
import { ArticleAssessmentText } from "../services/article-assessment-text";

type Dependencies<Model> = {
  GetArticleContentOHQ: Articles.OHQ.GetArticleContentOHQ;
  InterestModel: Assessments.Ports.InterestModelPort<Model>;
  ArticleInterestRepository: Assessments.Ports.ArticleInterestRepositoryPort;
};

export const ArticleInterestPredictJobHandler =
  <Model>(deps: Dependencies<Model>) =>
  async (job: Assessments.Jobs.ArticleInterestPredictJobType): Promise<void> => {
    const article = await deps.GetArticleContentOHQ.execute(job.payload.articleId);
    if (!article) return;

    const text = ArticleAssessmentText.compose(article);
    if (text === null) return;

    const prediction = await deps.InterestModel.predict(article.userId, { text, source: article.source });
    if (!prediction) return;

    await deps.ArticleInterestRepository.save({
      articleId: job.payload.articleId,
      userId: article.userId,
      probability: prediction.probability,
      modelVersion: prediction.version,
    });
  };
