import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";

export type ReadableArticle = { title: string; html: string; text: string };

export type NewspaperFileArticle = {
  content: ReadableArticle;
  readingTime: tools.IntegerPositiveType | null;
};

export class NewspaperFile extends bg.FileDraft {
  static readonly MIME = tools.Mime.fromString("text/html");

  readonly title: string;

  constructor(
    private readonly articles: ReadonlyArray<NewspaperFileArticle>,
    scheduledAt: tools.Timestamp,
  ) {
    const datetime = tools.DateFormatter.datetime(scheduledAt);

    super(
      v.parse(tools.Basename, `articles-${datetime.replace(/[/ ]/g, "-").replace(":", "")}`),
      v.parse(tools.Extension, "html"),
      NewspaperFile.MIME,
    );

    this.title = `Articles - ${datetime}`;
  }

  async create() {
    const entries = this.articles.map((article, index) => {
      const title = Bun.escapeHTML(article.content.title);

      return {
        anchor: `article-${index + 1}`,
        heading: article.readingTime === null ? title : `${title} (${article.readingTime} min)`,
        readingTime: article.readingTime,
        html: article.content.html,
      };
    });

    const total = entries.reduce((sum, entry) => sum + (entry.readingTime ?? 0), 0);
    const contents = entries.map((entry) => `<li><a href="#${entry.anchor}">${entry.heading}</a></li>`);
    const sections = entries.map(
      (entry) =>
        `<h2 id="${entry.anchor}" style="page-break-before: always">${entry.heading}</h2>${entry.html}`,
    );

    return [
      "<!doctype html>",
      '<html><head><meta charset="utf-8">',
      `<title>${this.title}</title>`,
      "</head><body>",
      `<p>Total reading time: ${total} min</p>`,
      `<h1>Contents</h1><ul>${contents.join("")}</ul>`,
      sections.join(""),
      "</body></html>",
    ].join("\n");
  }
}
