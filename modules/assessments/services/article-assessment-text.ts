import * as Articles from "+articles";

type ArticleAssessmentTextInput = Pick<Articles.OHQ.ArticleContent, "url" | "title" | "description">;

export class ArticleAssessmentText {
  static compose(article: ArticleAssessmentTextInput): string | null {
    if (article.title === null) return null;

    const host = Articles.VO.ArticleUrl.fromValue(article.url).host();
    const text = `${host} — ${article.title}`;

    return article.description === null ? text : `${text}. ${article.description}`;
  }
}
