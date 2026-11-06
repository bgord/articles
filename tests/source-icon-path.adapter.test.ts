import { describe, expect, test } from "bun:test";
import { SourceIconPath } from "+infra/adapters/sources/source-icon-path";
import * as mocks from "./mocks";

describe("SourceIconPath", () => {
  test("happy path", () => {
    expect(SourceIconPath.of(mocks.sourceId, mocks.storedSourceIcon.contentType)).toEqual(
      `/api/sources/${mocks.sourceId}/icon`,
    );
  });

  test("checked, no icon found", () => {
    expect(SourceIconPath.of(mocks.sourceId, null)).toEqual(null);
  });

  test("not checked yet", () => {
    expect(SourceIconPath.of(mocks.sourceId, undefined)).toEqual(null);
  });
});
