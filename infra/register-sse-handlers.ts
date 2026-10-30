import * as Newspapers from "+newspapers";
import type { BootstrapType } from "+infra/bootstrap";

export function registerSseHandlers({ Tools }: BootstrapType) {
  for (const name of [
    Newspapers.Events.NEWSPAPER_SENT_EVENT,
    Newspapers.Events.NEWSPAPER_FAILED_EVENT,
  ] as const) {
    Tools.EventBus.on(name, async (event) => {
      const subject = await Tools.SseSubject.of(event.payload.userId);

      await Tools.SseRegistry.emit(subject.hex.get(), event);
    });
  }
}
