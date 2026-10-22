import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Source.remove", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("SourceBelongsToUser", () => {
    const source = Sources.Aggregates.Source.build(mocks.sourceId, [mocks.GenericSourceAddedEvent], deps);

    expect(() => source.remove(mocks.anotherUserId)).toThrow(Sources.Invariants.SourceBelongsToUser.error);
  });

  test("SourceIsActive - removed", () => {
    const source = Sources.Aggregates.Source.build(
      mocks.sourceId,
      [mocks.GenericSourceAddedEvent, mocks.GenericSourceRemovedEvent],
      deps,
    );

    expect(() => source.remove(mocks.userId)).toThrow(Sources.Invariants.SourceIsActive.error);
  });

  test("happy path", async () => {
    const source = Sources.Aggregates.Source.build(mocks.sourceId, [mocks.GenericSourceAddedEvent], deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () => source.remove(mocks.userId));

    expect(source.pullEvents()).toEqual([mocks.GenericSourceRemovedEvent]);
  });
});
