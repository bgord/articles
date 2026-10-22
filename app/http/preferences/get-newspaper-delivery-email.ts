import type * as bg from "@bgord/bun";
import type * as Preferences from "+preferences";

type Dependencies = { GetNewspaperDeliveryEmailQuery: Preferences.Queries.GetNewspaperDeliveryEmail };

export const GetNewspaperDeliveryEmail =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const newspaperDeliveryEmail = await deps.GetNewspaperDeliveryEmailQuery.execute(userId);

    return Response.json({ newspaperDeliveryEmail });
  };
