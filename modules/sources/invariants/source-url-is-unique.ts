import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class SourceUrlIsUniqueError extends Error {}

type SourceUrlIsUniqueConfigType = { count: tools.IntegerNonNegativeType };

class SourceUrlIsUniqueFactory extends bg.Invariant<SourceUrlIsUniqueConfigType> {
  passes(config: SourceUrlIsUniqueConfigType) {
    return config.count === 0;
  }

  readonly message = "source.url.is.unique";
  error = SourceUrlIsUniqueError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const SourceUrlIsUnique = new SourceUrlIsUniqueFactory();
