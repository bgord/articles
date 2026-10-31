// cSpell:ignore metatags oembed
import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import { YoutubeVideoUrl } from "./youtube-video-url";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

const Oembed = v.object({ title: v.string(), type: v.string() });

export class MetatagsScraperYoutubeAdapter implements Articles.Ports.MetatagsScraperPort {
  static readonly OEMBED = "https://www.youtube.com/oembed";

  constructor(private readonly deps: Dependencies) {}

  async scrape(url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    if (!YoutubeVideoUrl.matches(url)) return { kind: Articles.VO.ArticleKindEnum.article };

    const response = await this.deps.WebPageFetcher.fetch(
      `${MetatagsScraperYoutubeAdapter.OEMBED}?url=${encodeURIComponent(url.get())}&format=json`,
    ).catch(() => null);

    if (!response?.ok) return { kind: Articles.VO.ArticleKindEnum.article };

    const oembed = v.safeParse(Oembed, await response.json().catch(() => null));

    if (!oembed.success) return { kind: Articles.VO.ArticleKindEnum.article };

    const kind =
      oembed.output.type === "video"
        ? Articles.VO.ArticleKindEnum.video
        : Articles.VO.ArticleKindEnum.article;
    const title = v.safeParse(Articles.VO.ArticleTitle, oembed.output.title);

    return title.success ? { title: title.output, kind } : { kind };
  }
}
