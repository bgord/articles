import type * as Articles from "+articles";
import type * as Assessments from "+assessments";
import { ArticleAssessmentText } from "../services/article-assessment-text";

type Dependencies = {
  GetArticleContentOHQ: Articles.OHQ.GetArticleContentOHQ;
  ClickbaitAssessor: Assessments.Ports.ClickbaitAssessorPort;
  ArticleClickbaitRepository: Assessments.Ports.ArticleClickbaitRepositoryPort;
};

export const ArticleClickbaitAssessJobHandler =
  (deps: Dependencies) =>
  async (job: Assessments.Jobs.ArticleClickbaitAssessJobType): Promise<void> => {
    const article = await deps.GetArticleContentOHQ.execute(job.payload.articleId);
    if (!article) return;

    const text = ArticleAssessmentText.compose(article);
    if (text === null) return;

    const assessment = await deps.ClickbaitAssessor.assess(text);
    if (!assessment) return;

    await deps.ArticleClickbaitRepository.save({
      articleId: job.payload.articleId,
      userId: article.userId,
      clickbait: assessment.clickbait,
    });
  };
