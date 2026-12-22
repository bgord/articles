import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import * as Newspapers from "+newspapers";
import * as Preferences from "+preferences";
import * as Sources from "+sources";

const brands = Object.entries({
  ...Articles.VO,
  ...Assessments.VO,
  ...Newspapers.VO,
  ...Preferences.VO,
  ...Sources.VO,
}).flatMap(([name, value]) =>
  value instanceof Object && "pipe" in value
    ? value.pipe.filter((action) => action.type === "brand").map((action) => [name, action.name])
    : [],
);

describe("brands", () => {
  test.each(brands)("%s", (name, brand) => {
    expect(brand).toEqual(name);
  });
});
