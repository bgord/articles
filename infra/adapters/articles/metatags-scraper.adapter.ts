// cSpell:ignore metatags
import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import type { EnvironmentResultType } from "+infra/env";
import { MetatagsScraperCompositeAdapter } from "./metatags-scraper-composite.adapter";
import { MetatagsScraperHtmlRewriterAdapter } from "./metatags-scraper-html-rewriter.adapter";
import { MetatagsScraperNoopAdapter } from "./metatags-scraper-noop.adapter";
import { MetatagsScraperYoutubeAdapter } from "./metatags-scraper-youtube.adapter";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export function createMetatagsScraper(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Articles.Ports.MetatagsScraperPort {
  const HtmlRewriter = new MetatagsScraperHtmlRewriterAdapter(deps);
  const Youtube = new MetatagsScraperYoutubeAdapter(deps);

  return {
    [bg.NodeEnvironmentEnum.local]: new MetatagsScraperNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new MetatagsScraperNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new MetatagsScraperNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new MetatagsScraperCompositeAdapter({
      inner: [Youtube, HtmlRewriter],
    }),
  }[Env.type];
}
