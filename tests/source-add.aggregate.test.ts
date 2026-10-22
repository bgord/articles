import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Source.add", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", async () => {
    await bg.CorrelationStorage.run(mocks.correlationId, async () => {
      const source = Sources.Aggregates.Source.add(mocks.sourceId, mocks.sourceUrl, mocks.userId, deps);

      expect(source.revision).toEqual(new tools.Revision(1));
      expect(source.pullEvents()).toEqual([mocks.GenericSourceAddedEvent]);
    });
  });
});
