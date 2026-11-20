import type * as bg from "@bgord/bun";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import type * as Newspapers from "+newspapers";
import type * as ArticlesVO from "+articles/value-objects";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export class ArticleContentReaderReadabilityAdapter implements Newspapers.Ports.ArticleContentReaderPort {
  constructor(private readonly deps: Dependencies) {}

  async read(url: ArticlesVO.ArticleUrlValueType): Promise<Newspapers.Ports.ReadableArticle | null> {
    const response = await this.deps.WebPageFetcher.fetch(url).catch(() => null);

    if (!response?.ok) return null;
    if (!response.headers.get("content-type")?.includes("text/html")) return null;

    const { document } = parseHTML(await response.text());
    const location = response.url || url;
    const base = document.querySelector("base[href]") ?? document.createElement("base");

    base.setAttribute("href", URL.parse(base.getAttribute("href") ?? "", location)?.href ?? location);
    if (!base.parentNode) document.head.prepend(base);
    Object.defineProperty(document, "documentURI", { value: location });

    const article = new Readability(document).parse();

    if (!(article?.content && article.textContent)) return null;

    return { title: article.title || url, html: article.content };
  }
}
