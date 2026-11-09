// cSpell:ignore metatags oembed
import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import { YoutubeOembed } from "+infra/adapters/system/youtube-oembed";
import { YoutubeVideoUrl } from "./youtube-video-url";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

const Oembed = v.object({ title: v.string(), type: v.string() });

export class MetatagsScraperYoutubeAdapter implements Articles.Ports.MetatagsScraperPort {
  constructor(private readonly deps: Dependencies) {}

  async scrape(url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    if (!YoutubeVideoUrl.matches(url)) return { kind: Articles.VO.ArticleKindEnum.article };

    const oembed = await YoutubeOembed.read(this.deps.WebPageFetcher, url.get(), Oembed);

    if (!oembed) return { kind: Articles.VO.ArticleKindEnum.article };

    const kind =
      oembed.type === "video" ? Articles.VO.ArticleKindEnum.video : Articles.VO.ArticleKindEnum.article;
    const title = v.safeParse(Articles.VO.ArticleTitle, oembed.title);

    return title.success ? { title: title.output, kind } : { kind };
  }
}
