import * as bg from "@bgord/bun";
import type * as Auth from "+auth";
import { HashContent } from "./hash-content.strategy";

const user = new bg.SubjectSegmentUserStrategy();

export const SseSubject = {
  request: new bg.SubjectRequestResolver([user], { HashContent }),
  of: (userId: Auth.VO.UserIdType) =>
    new bg.SubjectApplicationResolver([{ label: user.label, create: () => userId }], {
      HashContent,
    }).resolve(),
};
