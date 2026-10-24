import * as bg from "@bgord/bun";
import type * as Preferences from "+preferences";
import { NewspaperDeliveryEmailSetEvent } from "../events/NEWSPAPER_DELIVERY_EMAIL_SET_EVENT";
import { NewspaperDeliveryEmailHasChanged } from "../invariants/newspaper-delivery-email-has-changed";
import { PreferencesStream } from "../value-objects/preferences-stream";

type Dependencies = {
  EventStore: bg.EventStorePort<Preferences.Events.NewspaperDeliveryEmailSetEventType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  GetNewspaperDeliveryEmailQuery: Preferences.Queries.GetNewspaperDeliveryEmail;
};

export const handleNewspaperDeliveryEmailSetCommand =
  (deps: Dependencies) => async (command: Preferences.Commands.NewspaperDeliveryEmailSetCommandType) => {
    const current = await deps.GetNewspaperDeliveryEmailQuery.execute(command.payload.userId);

    if (
      !NewspaperDeliveryEmailHasChanged.passes({ current, candidate: command.payload.newspaperDeliveryEmail })
    )
      return;

    const event = bg.event(
      NewspaperDeliveryEmailSetEvent,
      PreferencesStream.of(command.payload.userId),
      { userId: command.payload.userId, newspaperDeliveryEmail: command.payload.newspaperDeliveryEmail },
      deps,
    );

    await deps.EventStore.save([event]);
  };
