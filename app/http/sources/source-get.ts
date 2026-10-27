import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";

type Dependencies = { GetSourceQuery: Sources.Queries.GetSource };

export const SourceGet =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const sourceId = v.parse(Sources.VO.SourceId, params["sourceId"]);
    const cursor = v.parse(v.optional(Sources.VO.SourceArticleCursor), body["cursor"]);

    const source = await deps.GetSourceQuery.execute(userId, sourceId, {
      cursor,
      limit: Sources.VO.SourceArticlePageLimit,
    });

    if (!source) return new Response(null, { status: 404 });

    return Response.json(source);
  };
