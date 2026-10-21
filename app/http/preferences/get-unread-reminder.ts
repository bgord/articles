import type * as bg from "@bgord/bun";
import type * as Preferences from "+preferences";

type Dependencies = { GetUnreadReminderQuery: Preferences.Queries.GetUnreadReminder };

export const GetUnreadReminder =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const unreadReminder = await deps.GetUnreadReminderQuery.execute(userId);

    return Response.json({ unreadReminder });
  };
