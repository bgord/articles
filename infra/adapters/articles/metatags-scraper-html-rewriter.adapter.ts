/* cSpell:disable */
import { Readability } from "@mozilla/readability";
import { decodeHTMLAttribute } from "entities";
import { parseHTML } from "linkedom";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as System from "+system";
import { ArticleDescriptionMax } from "+articles/value-objects/article-description.validation";
import { ArticleTitleMax } from "+articles/value-objects/article-title.validation";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

export class MetatagsScraperHtmlRewriterAdapter implements Articles.Ports.MetatagsScraperPort {
  constructor(private readonly deps: Dependencies) {}

  async scrape(url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    const response = await this.deps.WebPageFetcher.fetch(url.get()).catch(() => null);

    if (!response) return {};
    if (response.status === 404) throw new Error(Articles.Ports.MetatagsScraperError.NotFound);
    if (!response.ok) return {};
    if (!response.headers.get("content-type")?.includes("text/html")) {
      throw new Error(Articles.Ports.MetatagsScraperError.NotHtml);
    }

    const html = await response.text();
    const tags = new Map<string, string>();

    new HTMLRewriter()
      .on('meta[property="og:title"], meta[property="og:description"]', {
        element(element) {
          const property = element.getAttribute("property");
          const content = element.getAttribute("content");

          if (property && content && !tags.has(property)) tags.set(property, content);
        },
      })
      .transform(html);

    return {
      title: this.clip(Articles.VO.ArticleTitle, tags.get("og:title"), ArticleTitleMax),
      description: this.clip(
        Articles.VO.ArticleDescription,
        tags.get("og:description"),
        ArticleDescriptionMax,
      ),
      readingTime: this.readingTime(html),
    };
  }

  private readingTime(html: string): Articles.VO.ArticleReadingTimeType | undefined {
    const { document } = parseHTML(html);
    const text = new Readability(document).parse()?.textContent;

    if (!text) return undefined;

    return v.parse(Articles.VO.ArticleReadingTime, Articles.Services.ReadingTime.minutes(text));
  }

  private clip<T>(schema: v.GenericSchema<string, T>, value: string | undefined, max: number): T | undefined {
    if (value === undefined) return undefined;

    const result = v.safeParse(schema, decodeHTMLAttribute(value).trim().slice(0, max));

    return result.success ? result.output : undefined;
  }
}
