/* cSpell:disable */
import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Notifications from "+notifications";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("WeeklySummaryTotals", async () => {
  const di = await bootstrap();

  const en = bg.TranslatorService.use(await di.Tools.TranslationsProvider.getTranslationsFor("en"));
  const pl = bg.TranslatorService.use(await di.Tools.TranslationsProvider.getTranslationsFor("pl"));

  test("tiles - en", () => {
    const totals = new Notifications.Services.WeeklySummaryTotals(mocks.weekStatistics, en, "en");

    expect(totals.tiles()).toEqual([
      { value: "1,200", label: "added" },
      { value: "7", label: "opened" },
      { value: "6", label: "read" },
      { value: "50", label: "dismissed" },
      { value: "0", label: "delivered" },
    ]);
  });

  test("tiles - pl", () => {
    const totals = new Notifications.Services.WeeklySummaryTotals(mocks.weekStatisticsSmall, pl, "pl");

    expect(totals.tiles()).toEqual([
      { value: "70", label: "dodane" },
      { value: "7", label: "otwarte" },
      { value: "6", label: "przeczytane" },
      { value: "50", label: "odrzucone" },
      { value: "0", label: "dostarczone" },
    ]);
  });

  test("isEmpty - empty week", () => {
    const totals = new Notifications.Services.WeeklySummaryTotals(mocks.weekStatisticsEmpty, en, "en");

    expect(totals.isEmpty()).toEqual(true);
  });

  test("isEmpty - week with activity", () => {
    const totals = new Notifications.Services.WeeklySummaryTotals(mocks.weekStatisticsSmall, en, "en");

    expect(totals.isEmpty()).toEqual(false);
  });
});
