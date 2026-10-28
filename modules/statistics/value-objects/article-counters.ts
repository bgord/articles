import type * as tools from "@bgord/tools";

export type ArticleCounters = {
  added: tools.IntegerNonNegativeType;
  opened: tools.IntegerNonNegativeType;
  read: tools.IntegerNonNegativeType;
  dismissed: tools.IntegerNonNegativeType;
  delivered: tools.IntegerNonNegativeType;
};
