import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as Newspapers from "+newspapers";
import * as Sources from "+sources";
import * as Statistics from "+statistics";

const commands = Object.entries({
  ...Articles.Commands,
  ...Newspapers.Commands,
  ...Sources.Commands,
  ...Statistics.Commands,
}).filter(([_, value]) => typeof value === "string");

describe("commands", () => {
  test.each(commands)("%s", (name, command) => {
    expect(command).toEqual(name);
  });
});
