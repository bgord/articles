import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceIconPath", () => {
  test("happy path", () => {
    expect(Sources.Services.SourceIconPath.of(mocks.sourceId)).toEqual(`/api/sources/${mocks.sourceId}/icon`);
  });
});
