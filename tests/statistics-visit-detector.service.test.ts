import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Statistics from "+statistics";
import * as mocks from "./mocks";

describe("StatisticsVisitDetector", () => {
  test("happy path - first app open", () => {
    const detector = new Statistics.Services.StatisticsVisitDetector(null, mocks.T0);

    expect(detector.startsVisit()).toEqual(true);
  });

  test("happy path - after window", () => {
    const detector = new Statistics.Services.StatisticsVisitDetector(
      mocks.T0,
      mocks.T0.add(tools.Duration.Minutes(16)),
    );

    expect(detector.startsVisit()).toEqual(true);
  });

  test("happy path - exactly window", () => {
    const detector = new Statistics.Services.StatisticsVisitDetector(
      mocks.T0,
      mocks.T0.add(tools.Duration.Minutes(15)),
    );

    expect(detector.startsVisit()).toEqual(true);
  });

  test("within window", () => {
    const detector = new Statistics.Services.StatisticsVisitDetector(
      mocks.T0,
      mocks.T0.add(tools.Duration.Minutes(14)),
    );

    expect(detector.startsVisit()).toEqual(false);
  });

  test("next last app opened at - first app open", () => {
    const detector = new Statistics.Services.StatisticsVisitDetector(null, mocks.T0);

    expect(detector.nextLastAppOpenedAt().ms).toEqual(mocks.T0.ms);
  });

  test("next last app opened at - within window", () => {
    const detector = new Statistics.Services.StatisticsVisitDetector(
      mocks.T0,
      mocks.T0.add(tools.Duration.Minutes(14)),
    );

    expect(detector.nextLastAppOpenedAt().ms).toEqual(mocks.T0.add(tools.Duration.Minutes(14)).ms);
  });
});
