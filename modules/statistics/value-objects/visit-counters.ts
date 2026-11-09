import type * as tools from "@bgord/tools";

export type VisitCounters = {
  today: tools.IntegerNonNegativeType;
  perDay: tools.IntegerNonNegativeType | null;
};
