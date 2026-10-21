import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Statistics from "+statistics";
import * as mocks from "./mocks";

describe("StatisticsAddedPerDayCalculator", () => {
  test("happy path", () => {
    const calculator = new Statistics.Services.StatisticsAddedPerDayCalculator(
      tools.Int.nonNegative(310),
      mocks.statisticsFirstDay,
      mocks.T0,
    );

    expect(calculator.calculate()).toEqual(tools.Int.nonNegative(10));
  });

  test("happy path - rounded", () => {
    const calculator = new Statistics.Services.StatisticsAddedPerDayCalculator(
      tools.Int.nonNegative(326),
      mocks.statisticsFirstDay,
      mocks.T0,
    );

    expect(calculator.calculate()).toEqual(tools.Int.nonNegative(11));
  });

  test("happy path - first day is today", () => {
    const calculator = new Statistics.Services.StatisticsAddedPerDayCalculator(
      tools.Int.nonNegative(7),
      tools.Day.fromTimestamp(mocks.T0).toIsoId(),
      mocks.T0,
    );

    expect(calculator.calculate()).toEqual(tools.Int.nonNegative(7));
  });

  test("no first day", () => {
    const calculator = new Statistics.Services.StatisticsAddedPerDayCalculator(
      tools.Int.nonNegative(0),
      null,
      mocks.T0,
    );

    expect(calculator.calculate()).toEqual(null);
  });
});
