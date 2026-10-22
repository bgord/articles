// cSpell:ignore linkedom
import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import type * as Newspapers from "+newspapers";
import type * as ArticlesVO from "+articles/value-objects";

type Dependencies = { TimeoutRunner: bg.TimeoutRunnerPort };

export class ArticleContentReaderReadabilityAdapter implements Newspapers.Ports.ArticleContentReaderPort {
  static readonly TIMEOUT = tools.Duration.Seconds(10);

  constructor(private readonly deps: Dependencies) {}

  async read(url: ArticlesVO.ArticleUrlValueType): Promise<Newspapers.Services.ReadableArticle | null> {
    const response = await this.fetch(url);

    if (!response?.ok) return null;
    if (!response.headers.get("content-type")?.includes("text/html")) return null;

    const { document } = parseHTML(await response.text());
    const article = new Readability(document).parse();

    if (!(article?.content && article.textContent)) return null;

    return { title: article.title || url, html: article.content, text: article.textContent };
  }

  private async fetch(url: ArticlesVO.ArticleUrlValueType): Promise<Response | null> {
    try {
      return await this.deps.TimeoutRunner.run(fetch(url), ArticleContentReaderReadabilityAdapter.TIMEOUT);
    } catch {
      return null;
    }
  }
}
