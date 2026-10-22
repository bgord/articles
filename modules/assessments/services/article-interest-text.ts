import type * as Articles from "+articles";

type ArticleInterestTextInput = Pick<Articles.Queries.ArticleContent, "url" | "title" | "description">;

export class ArticleInterestText {
  static compose(article: ArticleInterestTextInput): string | null {
    if (article.title === null) return null;

    const host = new URL(article.url).hostname.replace(/^www\./, "");
    const text = `${host} — ${article.title}`;

    return article.description === null ? text : `${text}. ${article.description}`;
  }
}
