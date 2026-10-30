import type * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Newspapers from "+newspapers";
import { NewspaperCursor } from "+app/services/newspaper-cursor";
import { NewspaperPageLimit } from "+app/services/newspaper-page-limit";

type Dependencies = { ListNewspapersQuery: Newspapers.Queries.ListNewspapers };

export const NewspaperList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const cursor = v.parse(v.optional(NewspaperCursor), body["cursor"]);

    const newspapers = await deps.ListNewspapersQuery.execute(userId, {
      cursor,
      limit: NewspaperPageLimit,
    });

    return Response.json(newspapers);
  };
