import * as tools from "@bgord/tools";
import { ReadingTime } from "./reading-time";

export type ReadableArticle = { title: string; html: string; text: string };

export class NewspaperFile {
  constructor(
    private readonly articles: ReadonlyArray<ReadableArticle>,
    private readonly scheduledAt: tools.Timestamp,
  ) {}

  compose(): string {
    const entries = this.articles.map((article, index) => {
      const minutes = ReadingTime.minutes(article.text);

      return {
        anchor: `article-${index + 1}`,
        heading: `${Bun.escapeHTML(article.title)} (${minutes} min)`,
        minutes,
        html: article.html,
      };
    });

    const total = entries.reduce((sum, entry) => sum + entry.minutes, 0);
    const contents = entries.map((entry) => `<li><a href="#${entry.anchor}">${entry.heading}</a></li>`);
    const sections = entries.map(
      (entry) =>
        `<h2 id="${entry.anchor}" style="page-break-before: always">${entry.heading}</h2>${entry.html}`,
    );

    return [
      "<!doctype html>",
      '<html><head><meta charset="utf-8">',
      `<title>raok · ${tools.DateFormatter.datetime(this.scheduledAt)}</title>`,
      "</head><body>",
      `<p>Total reading time: ${total} min</p>`,
      `<h1>Contents</h1><ul>${contents.join("")}</ul>`,
      sections.join(""),
      "</body></html>",
    ].join("\n");
  }
}
