import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Newspapers from "+newspapers";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Newspaper.fail", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("NewspaperIsScheduled - sent", () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent, mocks.GenericNewspaperSentEvent],
      deps,
    );

    expect(() => newspaper.fail(Newspapers.VO.NewspaperFailureReasonOptions.unspecified)).toThrow(
      Newspapers.Invariants.NewspaperIsScheduled.error,
    );
  });

  test("NewspaperIsScheduled - failed", () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent, mocks.GenericNewspaperFailedEvent],
      deps,
    );

    expect(() => newspaper.fail(Newspapers.VO.NewspaperFailureReasonOptions.unspecified)).toThrow(
      Newspapers.Invariants.NewspaperIsScheduled.error,
    );
  });

  test("happy path", async () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      newspaper.fail(Newspapers.VO.NewspaperFailureReasonOptions.unspecified),
    );

    expect(newspaper.pullEvents()).toEqual([mocks.GenericNewspaperFailedEvent]);
  });

  test("happy path - outside reservation window", async () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      newspaper.fail(Newspapers.VO.NewspaperFailureReasonOptions.outside_reservation_window),
    );

    expect(newspaper.pullEvents()).toEqual([mocks.GenericNewspaperFailedEventOutsideReservationWindow]);
  });
});
