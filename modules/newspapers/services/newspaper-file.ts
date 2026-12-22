import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as ArticlesVO from "+articles/value-objects";
import type { ReadableArticle } from "../ports/article-content-reader";

export type NewspaperFileArticle = {
  content: ReadableArticle;
  url: ArticlesVO.ArticleUrlValueType;
  readingTime: tools.IntegerPositiveType | null;
};

export class NewspaperFile extends bg.FileDraft {
  readonly title: string;

  constructor(
    private readonly articles: ReadonlyArray<NewspaperFileArticle>,
    private readonly scheduledAt: tools.Timestamp,
  ) {
    const datetime = tools.DateFormatter.datetime(scheduledAt);

    super(
      v.parse(tools.Basename, `articles-${datetime.replaceAll(/[/ ]/g, "-").replace(":", "")}`),
      tools.Mimes.html.extension,
      tools.Mimes.html.mime,
    );

    this.title = `Articles - ${datetime}`;
  }

  async create() {
    const entries = this.articles.map((article, index) => ({
      anchor: `article-${index + 1}`,
      title: Bun.escapeHTML(article.content.title),
      url: Bun.escapeHTML(article.url),
      host: ArticlesVO.ArticleUrl.fromValue(article.url).host(),
      readingTime: article.readingTime,
      html: article.content.html,
    }));

    const total = this.articles.reduce((sum, article) => sum + (article.readingTime ?? 0), 0);

    const contents = entries.map((entry) => {
      const readingTime = entry.readingTime === null ? "" : ` (${entry.readingTime} min)`;

      return `<li><a href="#${entry.anchor}">${entry.title}</a>${readingTime}</li>`;
    });

    const articles = entries.map((entry) => {
      const readingTime = entry.readingTime === null ? "" : ` · ${entry.readingTime} min`;

      return [
        `<article id="${entry.anchor}" style="page-break-before: always">`,
        `<h1>${entry.title}</h1>`,
        `<p><a href="${entry.url}">${entry.host}</a>${readingTime}</p>`,
        entry.html,
        "</article>",
      ].join("\n");
    });

    return [
      "<!doctype html>",
      '<html><head><meta charset="utf-8">',
      `<title>${this.title}</title>`,
      "<style>img { max-width: 100%; height: auto } pre { white-space: pre-wrap }</style>",
      "</head><body>",
      `<header><h1>Articles - ${tools.DateFormatter.date(this.scheduledAt)}</h1>${total === 0 ? "" : `<p>Total reading time: ${total} min</p>`}</header>`,
      `<nav><h2>Contents</h2><ol>${contents.join("")}</ol></nav>`,
      ...articles,
      "</body></html>",
    ].join("\n");
  }
}
