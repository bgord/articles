import * as bg from "@bgord/bun";
import * as ArticlesVO from "+articles/value-objects";

class NewspaperArticleIsLegibleError extends Error {}

type NewspaperArticleIsLegibleConfigType = { kind: ArticlesVO.ArticleKindEnum };

class NewspaperArticleIsLegibleFactory extends bg.Invariant<NewspaperArticleIsLegibleConfigType> {
  passes(config: NewspaperArticleIsLegibleConfigType) {
    return config.kind !== ArticlesVO.ArticleKindEnum.video;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.article.is.legible";
  error = NewspaperArticleIsLegibleError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const NewspaperArticleIsLegible = new NewspaperArticleIsLegibleFactory();
