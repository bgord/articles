import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

class SourceBelongsToUserError extends Error {}

type SourceBelongsToUserConfigType = {
  userId: Auth.VO.UserIdType | undefined;
  requesterId: Auth.VO.UserIdType;
};

class SourceBelongsToUserFactory extends bg.Invariant<SourceBelongsToUserConfigType> {
  passes(config: SourceBelongsToUserConfigType) {
    return config.userId === config.requesterId;
  }

  // Stryker disable next-line StringLiteral
  message = "source.belongs.to.user";
  error = SourceBelongsToUserError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const SourceBelongsToUser = new SourceBelongsToUserFactory();
