import { describe, expect, test } from "bun:test";
import { EventUpcaster } from "+infra/tools/event-upcaster";
import * as mocks from "./mocks";

describe("EventUpcaster", () => {
  test("NEWSPAPER_FAILED_EVENT - v1 to v2", () => {
    const event = EventUpcaster.upcast(mocks.GenericNewspaperFailedEventV1);

    expect(event).toEqual(mocks.GenericNewspaperFailedEvent);
  });
});
