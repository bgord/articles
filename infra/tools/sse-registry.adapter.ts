import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Newspapers from "+newspapers";

type AcceptedEvent = Newspapers.Events.NewspaperSentEventType | Newspapers.Events.NewspaperFailedEventType;

export function createSseRegistry(): bg.SseRegistryPort<AcceptedEvent> {
  const SseRegistry = new bg.SseRegistryAdapter<AcceptedEvent>();

  return new bg.SseRegistryWithLimitAdapter({ inner: SseRegistry, limit: tools.Int.positive(10) });
}
