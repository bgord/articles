import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceFailing", () => {
  test("isAlarming - happy path", () => {
    const failing = new Sources.Services.SourceFailing(mocks.T0, mocks.sourceFailingSince);

    expect(failing.isAlarming()).toEqual(true);
  });

  test("isAlarming - happy path - at threshold", () => {
    const failing = new Sources.Services.SourceFailing(mocks.T0, mocks.sourceFailingSinceAtThreshold);

    expect(failing.isAlarming()).toEqual(true);
  });

  test("isAlarming - below threshold", () => {
    const failing = new Sources.Services.SourceFailing(mocks.T0, mocks.sourceFailingSinceBelowThreshold);

    expect(failing.isAlarming()).toEqual(false);
  });

  test("isAlarming - not failing", () => {
    const failing = new Sources.Services.SourceFailing(mocks.T0, null);

    expect(failing.isAlarming()).toEqual(false);
  });
});
