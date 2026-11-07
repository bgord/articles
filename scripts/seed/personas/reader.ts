import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type { BootstrapType } from "+infra/bootstrap";
import { createAccount } from "../account";
import { addHostBlacklistHost, addSourceArticles, addTitleBlacklistToken } from "../articles";
import { now, withClock } from "../clock";
import type * as fixtures from "../fixtures";
import { addSource, addSourceCrawlFailure, addSourceIcon, addSourceTitle } from "../sources";

export async function seedReader(
  di: BootstrapType,
  persona:
    | typeof fixtures.reader
    | typeof fixtures.readerMutation
    | typeof fixtures.readerSourceMutation
    | typeof fixtures.readerArchiveMutation
    | typeof fixtures.hoarder,
) {
  const userId = await createAccount(di, persona.email);

  for (const source of Object.values(persona.sources)) {
    await withClock(new bg.ClockFixedAdapter(now.subtract(tools.Duration.Ms(source.addedAgo))), () =>
      addSource(di, userId, source),
    );

    if (source.title !== null) await addSourceTitle(di, source.id, source.title);

    if (source.icon !== null) await addSourceIcon(di, source.id, source.icon);

    await addSourceArticles(di, userId, source);

    if (source.failure !== null) {
      await withClock(
        new bg.ClockFixedAdapter(now.subtract(tools.Duration.Ms(source.failure.failingAgo))),
        () => addSourceCrawlFailure(di, source.id, source.failure.error),
      );
    }
  }

  for (const [index, token] of persona.titleBlacklist.entries()) {
    await withClock(new bg.ClockFixedAdapter(now.subtract(tools.Duration.Days(index + 1))), () =>
      addTitleBlacklistToken(di, userId, token),
    );
  }

  for (const [index, host] of persona.hostBlacklist.entries()) {
    await withClock(new bg.ClockFixedAdapter(now.subtract(tools.Duration.Days(index + 1))), () =>
      addHostBlacklistHost(di, userId, host),
    );
  }

  console.log(`[✓] ${persona.email} sources added, articles kept, dismissed and left unread, blacklists set`);
}
