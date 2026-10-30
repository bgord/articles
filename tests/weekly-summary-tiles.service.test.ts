/* cSpell:disable */
import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Notifications from "+notifications";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("WeeklySummaryTiles", async () => {
  const di = await bootstrap();

  const en = bg.TranslatorService.use(await di.Tools.TranslationsProvider.getTranslationsFor("en"), "en");
  const pl = bg.TranslatorService.use(await di.Tools.TranslationsProvider.getTranslationsFor("pl"), "pl");

  test("tiles - en", () => {
    const tiles = new Notifications.Services.WeeklySummaryTiles(mocks.weekStatistics, en, "en");

    expect(tiles.tiles()).toEqual([
      { value: "1,200", label: "added" },
      { value: "7", label: "opened" },
      { value: "6", label: "read" },
      { value: "50", label: "dismissed" },
      { value: "0", label: "delivered" },
    ]);
  });

  test("tiles - pl", () => {
    const tiles = new Notifications.Services.WeeklySummaryTiles(mocks.weekStatistics, pl, "pl");

    expect(tiles.tiles()).toEqual([
      { value: "1 200", label: "dodane" },
      { value: "7", label: "otwarte" },
      { value: "6", label: "przeczytane" },
      { value: "50", label: "odrzucone" },
      { value: "0", label: "dostarczone" },
    ]);
  });
});
