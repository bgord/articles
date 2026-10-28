import * as bg from "@bgord/bun";
import * as ArticlesVO from "+articles/value-objects";

class NewspaperArticleKindIsSupportedError extends Error {}

type NewspaperArticleKindIsSupportedConfigType = { kind: ArticlesVO.ArticleKindEnum };

class NewspaperArticleKindIsSupportedFactory extends bg.Invariant<NewspaperArticleKindIsSupportedConfigType> {
  passes(config: NewspaperArticleKindIsSupportedConfigType) {
    return config.kind !== ArticlesVO.ArticleKindEnum.video;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.article.kind.is.supported";
  error = NewspaperArticleKindIsSupportedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const NewspaperArticleKindIsSupported = new NewspaperArticleKindIsSupportedFactory();
