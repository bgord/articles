import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { is } from "drizzle-orm";
import { SQLiteTable } from "drizzle-orm/sqlite-core";
import * as v from "valibot";
import { MetatagsScraperNoopAdapter } from "+infra/adapters/articles/metatags-scraper-noop.adapter";
import { FeedLinkDiscovererNoopAdapter } from "+infra/adapters/sources/feed-link-discoverer-noop.adapter";
import { FeedReaderNoopAdapter } from "+infra/adapters/sources/feed-reader-noop.adapter";
import { bootstrap } from "+infra/bootstrap";
import { db } from "+infra/db";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as Schema from "+infra/schema";
import { Clock } from "./seed/clock";
import * as fixtures from "./seed/fixtures";
import { seedEmpty } from "./seed/personas/empty";
import { seedReader } from "./seed/personas/reader";

const tables = Object.values(Schema).filter((value) => is(value, SQLiteTable));

void (async function main() {
  for (const table of tables) await db.delete(table);

  const di = await bootstrap();

  di.Adapters.System.Clock.now = () => Clock.now();

  di.Adapters.Articles.MetatagsScraper = new MetatagsScraperNoopAdapter();
  di.Adapters.Sources.FeedLinkDiscoverer = new FeedLinkDiscovererNoopAdapter();
  di.Adapters.Sources.FeedReader = new FeedReaderNoopAdapter();

  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const correlationId = v.parse(bg.CorrelationId, di.Adapters.System.IdProvider.generate());

  await bg.CorrelationStorage.run(correlationId, async () => {
    await seedEmpty(di, fixtures.empty);
    await seedEmpty(di, fixtures.emptyMutation);
    await seedReader(di, fixtures.reader);
    await seedReader(di, fixtures.readerMutation);

    await di.Adapters.System.Sleeper.wait(tools.Duration.Ms(1));

    process.exit(0);
  });
})();
