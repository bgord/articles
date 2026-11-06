import { describe, expect, test } from "bun:test";
import { SourceIconPath } from "+infra/adapters/sources/source-icon-path";
import * as mocks from "./mocks";

describe("SourceIconPath", () => {
  test("happy path", () => {
    expect(SourceIconPath.of(mocks.sourceId)).toEqual(`/api/sources/${mocks.sourceId}/icon`);
  });
});
