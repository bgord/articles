import * as Articles from "+articles";

type ArticleAssessmentTextInput = Pick<Articles.OHQ.ArticleContent, "url" | "title" | "description">;

export class ArticleAssessmentText {
  constructor(
    readonly host: string,
    readonly headline: string,
  ) {}

  static compose(article: ArticleAssessmentTextInput): ArticleAssessmentText | null {
    if (article.title === null) return null;

    const host = Articles.VO.ArticleUrl.fromValue(article.url).host();
    const headline =
      article.description === null ? article.title : `${article.title}. ${article.description}`;

    return new ArticleAssessmentText(host, headline);
  }

  toString(): string {
    return `${this.host} - ${this.headline}`;
  }
}
