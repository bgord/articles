import { describe, expect, test } from "bun:test";
import * as Newspapers from "+newspapers";
import * as mocks from "./mocks";

describe("NewspaperEffectiveStatus", () => {
  test("scheduled - fresh", () => {
    const status = new Newspapers.Services.NewspaperEffectiveStatus(mocks.T0);

    const result = status.of(Newspapers.VO.NewspaperStatusEnum.scheduled, mocks.newspaperCreatedAtFresh);

    expect(result).toEqual(Newspapers.VO.NewspaperStatusEnum.scheduled);
  });

  test("scheduled - stalled", () => {
    const status = new Newspapers.Services.NewspaperEffectiveStatus(mocks.T0);

    const result = status.of(Newspapers.VO.NewspaperStatusEnum.scheduled, mocks.newspaperCreatedAtStalled);

    expect(result).toEqual(Newspapers.VO.NewspaperStatusEnum.stalled);
  });

  test("sent - stalled", () => {
    const status = new Newspapers.Services.NewspaperEffectiveStatus(mocks.T0);

    const result = status.of(Newspapers.VO.NewspaperStatusEnum.sent, mocks.newspaperCreatedAtStalled);

    expect(result).toEqual(Newspapers.VO.NewspaperStatusEnum.sent);
  });

  test("failed - fresh", () => {
    const status = new Newspapers.Services.NewspaperEffectiveStatus(mocks.T0);

    const result = status.of(Newspapers.VO.NewspaperStatusEnum.failed, mocks.newspaperCreatedAtFresh);

    expect(result).toEqual(Newspapers.VO.NewspaperStatusEnum.failed);
  });
});
