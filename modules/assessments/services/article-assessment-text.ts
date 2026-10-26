import type * as Articles from "+articles";

type ArticleAssessmentTextInput = Pick<Articles.Queries.ArticleContent, "url" | "title" | "description">;

export class ArticleAssessmentText {
  static compose(article: ArticleAssessmentTextInput): string | null {
    if (article.title === null) return null;

    const host = new URL(article.url).hostname.replace(/^www\./, "");
    const text = `${host} — ${article.title}`;

    return article.description === null ? text : `${text}. ${article.description}`;
  }
}
