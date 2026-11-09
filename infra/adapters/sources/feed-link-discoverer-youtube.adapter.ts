// cSpell:ignore oembed
import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";

type Dependencies = {
  WebPageFetcher: bg.WebPageFetcherPort;
  FeedLinkDiscoverer: Sources.Ports.FeedLinkDiscovererPort;
};

const Oembed = v.object({ author_url: Sources.VO.SourceUrl });

export class FeedLinkDiscovererYoutubeAdapter implements Sources.Ports.FeedLinkDiscovererPort {
  static readonly FEED = "https://www.youtube.com/feeds/videos.xml";

  static readonly OEMBED = "https://www.youtube.com/oembed";

  constructor(private readonly deps: Dependencies) {}

  async discover(url: Sources.VO.SourceUrlType): Promise<ReadonlyArray<string>> {
    const { hostname, pathname } = new URL(url);

    if (v.parse(Sources.VO.SourceHost, hostname) !== "youtube.com") return [];

    const channel = pathname.match(/^\/channel\/(UC[\w-]{22})(?:\/|$)/)?.[1];

    if (channel) return [`${FeedLinkDiscovererYoutubeAdapter.FEED}?channel_id=${channel}`];

    if (pathname !== "/watch") return [];

    const response = await this.deps.WebPageFetcher.fetch(
      `${FeedLinkDiscovererYoutubeAdapter.OEMBED}?url=${encodeURIComponent(url)}&format=json`,
    ).catch(() => null);

    if (!response?.ok) return [];

    const oembed = v.safeParse(Oembed, await response.json().catch(() => null));

    if (!oembed.success) return [];

    return this.deps.FeedLinkDiscoverer.discover(oembed.output.author_url);
  }
}
