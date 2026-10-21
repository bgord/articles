import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

class ArticleBelongsToUserError extends Error {}

type ArticleBelongsToUserConfigType = {
  userId: Auth.VO.UserIdType | undefined;
  requesterId: Auth.VO.UserIdType;
};

class ArticleBelongsToUserFactory extends bg.Invariant<ArticleBelongsToUserConfigType> {
  passes(config: ArticleBelongsToUserConfigType) {
    return config.userId === config.requesterId;
  }

  // Stryker disable next-line StringLiteral
  message = "article.belongs.to.user";
  error = ArticleBelongsToUserError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleBelongsToUser = new ArticleBelongsToUserFactory();
