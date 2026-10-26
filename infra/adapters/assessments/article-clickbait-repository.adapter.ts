// cSpell:ignore clickbaits
import type * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class ArticleClickbaitRepositoryDrizzle implements Assessments.Ports.ArticleClickbaitRepositoryPort {
  constructor(private readonly deps: Dependencies) {}

  async save(clickbait: Assessments.Ports.ArticleClickbait): Promise<void> {
    const assessedAt = this.deps.Clock.now().ms;

    await db
      .insert(Schema.articleClickbaits)
      .values({ ...clickbait, assessedAt })
      .onConflictDoUpdate({
        target: Schema.articleClickbaits.articleId,
        set: { clickbait: clickbait.clickbait, assessedAt },
      });
  }
}

export function createArticleClickbaitRepository(
  deps: Dependencies,
): Assessments.Ports.ArticleClickbaitRepositoryPort {
  return new ArticleClickbaitRepositoryDrizzle(deps);
}
