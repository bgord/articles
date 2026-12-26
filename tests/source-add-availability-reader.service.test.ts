import { describe, expect, spyOn, test } from "bun:test";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SourceAddAvailabilityReader", async () => {
  const di = await bootstrap();
  const reader = new Sources.Services.SourceAddAvailabilityReader(di.Adapters.Sources);

  test("happy path", async () => {
    using getSourceAddFacts = spyOn(di.Adapters.Sources.GetSourceAddFactsQuery, "execute").mockResolvedValue({
      sourceUrls: [mocks.sourceUrl],
      hostsWithoutFeed: [],
    });

    const availability = await reader.read(mocks.userId, [mocks.articleUrl.host()]);

    expect(availability.for(mocks.articleUrl.host())).toEqual(mocks.actionUnavailable);
    expect(getSourceAddFacts).toHaveBeenCalledWith(mocks.userId, [mocks.sourceUrlParts.host]);
  });
});
