import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";

type Dependencies = { GetSourceQuery: Sources.Queries.GetSource };

export const SourceGet =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const userId = context.identity.authenticatedUserId();
    const sourceId = v.parse(Sources.VO.SourceId, params["sourceId"]);

    const source = await deps.GetSourceQuery.execute(userId, sourceId);

    if (!source) return new Response(null, { status: 404 });

    return Response.json(source);
  };
