import type * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class ArticleInterestRepositoryDrizzle implements Assessments.Ports.ArticleInterestRepositoryPort {
  constructor(private readonly deps: Dependencies) {}

  async save(interest: Assessments.Ports.ArticleInterest): Promise<void> {
    const predictedAt = this.deps.Clock.now().ms;

    await db
      .insert(Schema.articleInterests)
      .values({ ...interest, predictedAt })
      .onConflictDoUpdate({
        target: Schema.articleInterests.articleId,
        set: { probability: interest.probability, modelVersion: interest.modelVersion, predictedAt },
      });
  }
}

export function createArticleInterestRepository(
  deps: Dependencies,
): Assessments.Ports.ArticleInterestRepositoryPort {
  return new ArticleInterestRepositoryDrizzle(deps);
}
