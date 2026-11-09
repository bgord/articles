import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetSourceUrlForUserCountQueryDrizzle implements Sources.Queries.GetSourceUrlForUserCount {
  async execute(
    userId: Auth.VO.UserIdType,
    url: Sources.VO.SourceUrlValueType,
  ): Promise<tools.IntegerNonNegativeType> {
    const count = await db.$count(
      Schema.sources,
      and(
        eq(Schema.sources.userId, userId),
        eq(Schema.sources.url, url),
        eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active),
      ),
    );

    return tools.Int.nonNegative(count);
  }
}

export const GetSourceUrlForUserCountQuery = new GetSourceUrlForUserCountQueryDrizzle();
