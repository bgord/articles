// cSpell:ignore linkedom
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import type * as Newspapers from "+newspapers";
import type * as System from "+system";
import type * as ArticlesVO from "+articles/value-objects";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

export class ArticleContentReaderReadabilityAdapter implements Newspapers.Ports.ArticleContentReaderPort {
  constructor(private readonly deps: Dependencies) {}

  async read(url: ArticlesVO.ArticleUrlValueType): Promise<Newspapers.Services.ReadableArticle | null> {
    const response = await this.deps.WebPageFetcher.fetch(url).catch(() => null);

    if (!response?.ok) return null;
    if (!response.headers.get("content-type")?.includes("text/html")) return null;

    const { document } = parseHTML(await response.text());
    const article = new Readability(document).parse();

    if (!(article?.content && article.textContent)) return null;

    return { title: article.title || url, html: article.content, text: article.textContent };
  }
}
