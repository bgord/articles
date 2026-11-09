// cSpell:ignore oembed
import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";
import { YoutubeOembed } from "+infra/adapters/system/youtube-oembed";

type Dependencies = {
  WebPageFetcher: bg.WebPageFetcherPort;
  FeedLinkDiscoverer: Sources.Ports.FeedLinkDiscovererPort;
};

const Oembed = v.object({ author_url: Sources.VO.SourceUrlValue });

export class FeedLinkDiscovererYoutubeAdapter implements Sources.Ports.FeedLinkDiscovererPort {
  static readonly FEED = "https://www.youtube.com/feeds/videos.xml";

  constructor(private readonly deps: Dependencies) {}

  async discover(url: Sources.VO.SourceUrlValueType): Promise<ReadonlyArray<string>> {
    const { hostname, pathname } = new URL(url);

    if (v.parse(Sources.VO.SourceHost, hostname) !== "youtube.com") return [];

    const channel = pathname.match(/^\/channel\/(UC[\w-]{22})(?:\/|$)/)?.[1];

    if (channel) return [`${FeedLinkDiscovererYoutubeAdapter.FEED}?channel_id=${channel}`];

    if (pathname !== "/watch") return [];

    const oembed = await YoutubeOembed.read(this.deps.WebPageFetcher, url, Oembed);

    if (!oembed) return [];

    return this.deps.FeedLinkDiscoverer.discover(oembed.author_url);
  }
}
