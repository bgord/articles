import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Source.build", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("SourceExists", () => {
    expect(() => Sources.Aggregates.Source.build(mocks.sourceId, [], deps)).toThrow(
      Sources.Invariants.SourceExists.error,
    );
  });

  test("happy path - no pending events", () => {
    const source = Sources.Aggregates.Source.build(mocks.sourceId, [mocks.GenericSourceAddedEvent], deps);

    expect(source.pullEvents()).toEqual([]);
  });

  test("happy path - removed", () => {
    const source = Sources.Aggregates.Source.build(
      mocks.sourceId,
      [mocks.GenericSourceAddedEvent, mocks.GenericSourceRemovedEvent],
      deps,
    );

    expect(source.pullEvents()).toEqual([]);
  });
});
