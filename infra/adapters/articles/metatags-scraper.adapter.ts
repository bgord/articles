// cSpell:ignore metatags
import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import type * as System from "+system";
import type { EnvironmentResultType } from "+infra/env";
import { MetatagsScraperHtmlRewriterAdapter } from "./metatags-scraper-html-rewriter.adapter";
import { MetatagsScraperNoopAdapter } from "./metatags-scraper-noop.adapter";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

export function createMetatagsScraper(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Articles.Ports.MetatagsScraperPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new MetatagsScraperHtmlRewriterAdapter(deps),
    [bg.NodeEnvironmentEnum.test]: new MetatagsScraperNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new MetatagsScraperHtmlRewriterAdapter(deps),
    [bg.NodeEnvironmentEnum.production]: new MetatagsScraperHtmlRewriterAdapter(deps),
  }[Env.type];
}
