import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceFailure", () => {
  test("isAlarming - happy path", () => {
    const failure = new Sources.Services.SourceFailure(mocks.T0, mocks.sourceFailure);

    expect(failure.isAlarming()).toEqual(true);
  });

  test("isAlarming - happy path - at threshold", () => {
    const failure = new Sources.Services.SourceFailure(mocks.T0, mocks.sourceFailureAtThreshold);

    expect(failure.isAlarming()).toEqual(true);
  });

  test("isAlarming - below threshold", () => {
    const failure = new Sources.Services.SourceFailure(mocks.T0, mocks.sourceFailureBelowThreshold);

    expect(failure.isAlarming()).toEqual(false);
  });

  test("isAlarming - not failing", () => {
    const failure = new Sources.Services.SourceFailure(mocks.T0, null);

    expect(failure.isAlarming()).toEqual(false);
  });

  test("view - happy path", () => {
    const failure = new Sources.Services.SourceFailure(mocks.T0, mocks.sourceFailure);

    expect(failure.view()).toEqual({ ...mocks.sourceFailure, alarming: true });
  });

  test("view - not failing", () => {
    const failure = new Sources.Services.SourceFailure(mocks.T0, null);

    expect(failure.view()).toEqual(null);
  });
});
