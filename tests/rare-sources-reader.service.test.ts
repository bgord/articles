import { describe, expect, spyOn, test } from "bun:test";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("RareSourcesReader", async () => {
  const di = await bootstrap();
  const reader = new Sources.Services.RareSourcesReader(di.Adapters.Sources);

  test("happy path", async () => {
    using _ = spyOn(di.Adapters.Sources.ListSourceCadencesQuery, "execute").mockResolvedValue(
      mocks.sourceCadences,
    );

    const rareSources = await reader.read(mocks.userId, [mocks.sourceId, mocks.anotherSourceId]);

    expect(rareSources).toEqual(new Set([mocks.sourceId]));
  });
});
