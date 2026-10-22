import type * as bg from "@bgord/bun";
import type * as Newspapers from "+newspapers";

type Dependencies = { ListNewspapersQuery: Newspapers.Queries.ListNewspapers };

export const NewspaperList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const newspapers = await deps.ListNewspapersQuery.execute(userId);

    return Response.json(newspapers);
  };
