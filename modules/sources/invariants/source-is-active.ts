import * as bg from "@bgord/bun";
import * as VO from "+sources/value-objects";

class SourceIsActiveError extends Error {}

type SourceIsActiveConfigType = { status: VO.SourceStatusEnum };

class SourceIsActiveFactory extends bg.Invariant<SourceIsActiveConfigType> {
  passes(config: SourceIsActiveConfigType) {
    return config.status === VO.SourceStatusEnum.active;
  }

  // Stryker disable next-line StringLiteral
  message = "source.is.active";
  error = SourceIsActiveError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const SourceIsActive = new SourceIsActiveFactory();
