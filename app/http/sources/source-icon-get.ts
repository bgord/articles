import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Sources from "+sources";

type Dependencies = { GetSourceIconQuery: Sources.Queries.GetSourceIcon };

export const SourceIconGet =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();
    const sourceId = v.parse(Sources.VO.SourceId, context.request.params()["sourceId"]);

    const icon = await deps.GetSourceIconQuery.execute(userId, sourceId);

    if (!icon) return new Response(null, { status: 404 });

    return new Response(new Uint8Array(icon.bytes), {
      headers: {
        "Content-Type": icon.contentType,
        "Cache-Control": `private, max-age=${tools.Duration.Days(1).seconds}`,
        "Content-Security-Policy": "sandbox",
      },
    });
  };
