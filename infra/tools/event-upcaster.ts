import * as bg from "@bgord/bun";
import * as Newspapers from "+newspapers";

export const EventUpcaster = new bg.EventUpcasterChainAdapter({
  [Newspapers.Events.NEWSPAPER_SCHEDULED_EVENT]: [
    new bg.EventUpcasterStep({
      fromVersion: 1,
      toVersion: 2,
      upcast: (payload) => ({
        ...payload,
        deliveryChannel: Newspapers.VO.NewspaperDeliveryChannelOptions.email,
      }),
    }),
  ],
});
