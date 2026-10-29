import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type { BootstrapType } from "+infra/bootstrap";
import { createAccount } from "../account";
import { addArticle } from "../articles";
import { setArticleClickbait, setArticleInterest } from "../assessments";
import { now, withClock } from "../clock";
import type * as fixtures from "../fixtures";
import { setNewspaperDeliveryEmail } from "../preferences";
import { addSource, addSourceFeedProbeWithoutFeed } from "../sources";

export async function seedProcrastinator(
  di: BootstrapType,
  persona: typeof fixtures.procrastinator | typeof fixtures.procrastinatorMutation,
) {
  const userId = await createAccount(di, persona.email);

  await di.Adapters.System.Sleeper.wait(tools.Duration.Ms(1));

  await setNewspaperDeliveryEmail(di, userId, persona.newspaperDeliveryEmail);

  await withClock(new bg.ClockFixedAdapter(now.subtract(tools.Duration.Ms(persona.source.addedAgo))), () =>
    addSource(di, userId, persona.source),
  );

  await withClock(
    new bg.ClockFixedAdapter(now.subtract(tools.Duration.Ms(persona.rareSource.addedAgo))),
    () => addSource(di, userId, persona.rareSource),
  );

  await addSourceFeedProbeWithoutFeed(di, persona.hostWithoutFeed);

  const sources = { main: persona.source, rare: persona.rareSource };

  for (const article of persona.inbox) {
    await withClock(new bg.ClockFixedAdapter(now.subtract(tools.Duration.Ms(article.addedAgo))), async () => {
      const articleId = await addArticle(
        di,
        userId,
        article,
        article.source ? sources[article.source].id : null,
      );

      if (article.interest !== null) await setArticleInterest(di, userId, articleId, article.interest);
      if (article.clickbait !== null) await setArticleClickbait(di, userId, articleId, article.clickbait);
    });
  }

  console.log(`[✓] ${persona.email} delivery email set, source added, inbox filled with every row variant`);
}
