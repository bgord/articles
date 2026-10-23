import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type { BootstrapType } from "+infra/bootstrap";
import { createAccount } from "../account";
import { addArticle } from "../articles";
import { setArticleInterest } from "../assessments";
import { now, withClock } from "../clock";
import type * as fixtures from "../fixtures";
import { addSource } from "../sources";

export async function seedProcrastinator(
  di: BootstrapType,
  persona: typeof fixtures.procrastinator | typeof fixtures.procrastinatorMutation,
) {
  const userId = await createAccount(di, persona.email);

  await withClock(new bg.ClockFixedAdapter(now.subtract(tools.Duration.Ms(persona.source.addedAgo))), () =>
    addSource(di, userId, persona.source),
  );

  for (const article of persona.inbox) {
    await withClock(new bg.ClockFixedAdapter(now.subtract(tools.Duration.Ms(article.addedAgo))), async () => {
      const articleId = await addArticle(di, userId, article, article.rss ? persona.source.id : null);

      if (article.interest !== null) await setArticleInterest(di, userId, articleId, article.interest);
    });
  }

  console.log(`[✓] ${persona.email} source added, inbox filled with every row variant`);
}
