import * as bg from "@bgord/bun";
import type * as VO from "+articles/value-objects";

class ArticleTitleNotBlacklistedError extends Error {}

type ArticleTitleNotBlacklistedConfigType = {
  tokens: ReadonlyArray<VO.ArticleTitleTokenType>;
  blacklist: ReadonlyArray<VO.ArticleTitleTokenType>;
};

class ArticleTitleNotBlacklistedFactory extends bg.Invariant<ArticleTitleNotBlacklistedConfigType> {
  passes(config: ArticleTitleNotBlacklistedConfigType) {
    return !config.tokens.some((token) => config.blacklist.includes(token));
  }

  // Stryker disable next-line StringLiteral
  message = "article.title.not.blacklisted";
  error = ArticleTitleNotBlacklistedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleTitleNotBlacklisted = new ArticleTitleNotBlacklistedFactory();
