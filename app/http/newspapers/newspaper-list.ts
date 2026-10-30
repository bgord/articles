import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Newspapers from "+newspapers";

type Dependencies = { ListNewspapersQuery: Newspapers.Queries.ListNewspapers };

export const NewspaperList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const cursor = v.parse(v.optional(Newspapers.VO.NewspaperCursor), body["cursor"]);

    const newspapers = await deps.ListNewspapersQuery.execute(userId, {
      cursor,
      limit: Newspapers.VO.NewspaperPageLimit,
    });

    return Response.json(newspapers);
  };
