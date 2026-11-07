// cSpell:ignore metatags linkedom
import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import type { EnvironmentResultType } from "+infra/env";
import { MetatagsScraperCompositeAdapter } from "./metatags-scraper-composite.adapter";
import { MetatagsScraperLinkedomAdapter } from "./metatags-scraper-linkedom.adapter";
import { MetatagsScraperNoopAdapter } from "./metatags-scraper-noop.adapter";
import { MetatagsScraperYoutubeAdapter } from "./metatags-scraper-youtube.adapter";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export function createMetatagsScraper(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Articles.Ports.MetatagsScraperPort {
  const Linkedom = new MetatagsScraperLinkedomAdapter(deps);
  const Youtube = new MetatagsScraperYoutubeAdapter(deps);

  return {
    [bg.NodeEnvironmentEnum.local]: new MetatagsScraperNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new MetatagsScraperNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new MetatagsScraperNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new MetatagsScraperCompositeAdapter({
      inner: [Youtube, Linkedom],
    }),
  }[Env.type];
}
