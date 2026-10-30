import * as Newspapers from "+newspapers";
import type { BootstrapType } from "+infra/bootstrap";

export function registerSseHandlers({ Tools }: BootstrapType) {
  Tools.EventBus.on(Newspapers.Events.NEWSPAPER_SENT_EVENT, async (event) => {
    const subject = await Tools.SseSubject.of(event.payload.userId);

    await Tools.SseRegistry.emit(subject.hex.get(), event);
  });

  Tools.EventBus.on(Newspapers.Events.NEWSPAPER_FAILED_EVENT, async (event) => {
    const subject = await Tools.SseSubject.of(event.payload.userId);

    await Tools.SseRegistry.emit(subject.hex.get(), event);
  });
}
