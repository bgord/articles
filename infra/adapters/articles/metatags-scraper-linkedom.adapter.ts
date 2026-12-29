import type * as bg from "@bgord/bun";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import * as Articles from "+articles";
import { ArticleDescriptionMax } from "+articles/value-objects/article-description.validation";
import { ArticleTitleMax } from "+articles/value-objects/article-title.validation";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export class MetatagsScraperLinkedomAdapter implements Articles.Ports.MetatagsScraperPort {
  constructor(private readonly deps: Dependencies) {}

  async scrape(url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    const response = await this.deps.WebPageFetcher.fetch(url.get()).catch(() => null);

    if (!response) return { kind: Articles.VO.ArticleKindEnum.article };
    if (response.status === 404) throw new Error(Articles.Ports.MetatagsScraperError.NotFound);
    if (!response.ok) return { kind: Articles.VO.ArticleKindEnum.article };
    if (!response.headers.get("content-type")?.includes("text/html")) {
      throw new Error(Articles.Ports.MetatagsScraperError.NotHtml);
    }

    const { document } = parseHTML(await response.text());

    const title =
      Articles.Services.TextClip.to(
        Articles.VO.ArticleTitle,
        document.querySelector('meta[property="og:title"]')?.getAttribute("content") ?? undefined,
        ArticleTitleMax,
      ) ?? Articles.Services.TextClip.to(Articles.VO.ArticleTitle, document.title, ArticleTitleMax);
    const description =
      Articles.Services.TextClip.to(
        Articles.VO.ArticleDescription,
        document.querySelector('meta[property="og:description"]')?.getAttribute("content") ?? undefined,
        ArticleDescriptionMax,
      ) ??
      Articles.Services.TextClip.to(
        Articles.VO.ArticleDescription,
        document.querySelector('meta[name="description"]')?.getAttribute("content") ?? undefined,
        ArticleDescriptionMax,
      );
    const type = document.querySelector('meta[property="og:type"]')?.getAttribute("content") ?? undefined;

    let text: string | null | undefined;

    try {
      text = new Readability(document).parse()?.textContent;
    } catch {
      text = undefined;
    }

    return {
      title,
      description,
      readingTime: text ? Articles.Services.ReadingTime.minutes(text) : undefined,
      kind: type?.startsWith("video.")
        ? Articles.VO.ArticleKindEnum.video
        : Articles.VO.ArticleKindEnum.article,
    };
  }
}
