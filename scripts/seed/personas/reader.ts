import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type { BootstrapType } from "+infra/bootstrap";
import { createAccount } from "../account";
import { addSourceArticles } from "../articles";
import { now, withClock } from "../clock";
import type * as fixtures from "../fixtures";
import { addSource } from "../sources";

export async function seedReader(
  di: BootstrapType,
  persona: typeof fixtures.reader | typeof fixtures.readerMutation | typeof fixtures.readerSourceMutation,
) {
  const userId = await createAccount(di, persona.email);

  for (const source of Object.values(persona.sources)) {
    await withClock(new bg.ClockFixedAdapter(now.subtract(tools.Duration.Ms(source.addedAgo))), () =>
      addSource(di, userId, source),
    );

    await addSourceArticles(di, userId, source);
  }

  console.log(`[✓] ${persona.email} sources added, articles kept, dismissed and left unread`);
}
