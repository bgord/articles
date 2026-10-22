import * as bg from "@bgord/bun";
import * as VO from "+sources/value-objects";

class SourceExistsError extends Error {}

type SourceExistsConfigType = { status: VO.SourceStatusEnum };

class SourceExistsFactory extends bg.Invariant<SourceExistsConfigType> {
  passes(config: SourceExistsConfigType) {
    return config.status !== VO.SourceStatusEnum.initial;
  }

  // Stryker disable next-line StringLiteral
  message = "source.exists";
  error = SourceExistsError;
  kind = bg.InvariantFailureKind.not_found;
}

export const SourceExists = new SourceExistsFactory();
