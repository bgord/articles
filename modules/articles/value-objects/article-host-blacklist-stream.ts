import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Auth from "+auth";

export const ArticleHostBlacklistStream = {
  of: (userId: Auth.VO.UserIdType) => v.parse(bg.EventStream, `article_host_blacklist_${userId}`),
};
