import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { is } from "drizzle-orm";
import { SQLiteTable } from "drizzle-orm/sqlite-core";
import * as v from "valibot";
import { bootstrap } from "+infra/bootstrap";
import { db } from "+infra/db";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as Schema from "+infra/schema";
import { Clock } from "./seed/clock";
import * as fixtures from "./seed/fixtures";
import { Metatags } from "./seed/metatags";
import { seedDisposable } from "./seed/personas/disposable";
import { seedEmpty } from "./seed/personas/empty";
import { seedPolyglot } from "./seed/personas/polyglot";
import { seedProcrastinator } from "./seed/personas/procrastinator";
import { seedReader } from "./seed/personas/reader";
import { seedSubscriber } from "./seed/personas/subscriber";

const tables = Object.values(Schema).filter((value) => is(value, SQLiteTable));

void (async function main() {
  for (const table of tables) await db.delete(table);

  const di = await bootstrap();

  di.Adapters.System.Clock.now = () => Clock.now();
  di.Adapters.Articles.MetatagsScraper.scrape = (url) => Metatags.scrape(url);

  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const correlationId = v.parse(bg.CorrelationId, di.Adapters.System.IdProvider.generate());

  await bg.CorrelationStorage.run(correlationId, async () => {
    await seedEmpty(di, fixtures.empty);
    await seedEmpty(di, fixtures.emptyMutation);
    await seedReader(di, fixtures.reader);
    await seedReader(di, fixtures.readerMutation);
    await seedReader(di, fixtures.readerSourceMutation);
    await seedReader(di, fixtures.readerArchiveMutation);
    await seedReader(di, fixtures.hoarder);
    await seedProcrastinator(di, fixtures.procrastinator);
    await seedProcrastinator(di, fixtures.procrastinatorMutation);
    await seedPolyglot(di, fixtures.polyglot);
    await seedPolyglot(di, fixtures.polyglotMutation);
    await seedSubscriber(di, fixtures.subscriber);
    await seedDisposable(di);

    await di.Adapters.System.Sleeper.wait(tools.Duration.Ms(1));

    process.exit(0);
  });
})();
