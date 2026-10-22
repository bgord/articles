import { describe, expect, test } from "bun:test";
import * as Newspapers from "+newspapers";
import * as mocks from "./mocks";

describe("NewspaperReservationWindow", () => {
  test("start", () => {
    const window = new Newspapers.Services.NewspaperReservationWindow(mocks.T0);

    const result = window.start();

    expect(result).toEqual(mocks.newspaperReservationWindowStart);
  });
});
