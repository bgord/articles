import * as bg from "@bgord/bun";
import type * as VO from "+articles/value-objects";

class ArticleHostNotBlacklistedError extends Error {}

type ArticleHostNotBlacklistedConfigType = {
  host: VO.ArticleHostType;
  blacklist: ReadonlyArray<VO.ArticleHostType>;
};

class ArticleHostNotBlacklistedFactory extends bg.Invariant<ArticleHostNotBlacklistedConfigType> {
  passes(config: ArticleHostNotBlacklistedConfigType) {
    return !config.blacklist.some((host) => config.host === host || config.host.endsWith(`.${host}`));
  }

  // Stryker disable next-line StringLiteral
  message = "article.host.not.blacklisted";
  error = ArticleHostNotBlacklistedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleHostNotBlacklisted = new ArticleHostNotBlacklistedFactory();
