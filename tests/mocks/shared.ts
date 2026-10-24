import { expect } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";

export const correlationId = v.parse(bg.CorrelationId, "00000000-0000-0000-0000-000000000000");

export const commit = bg.CommitSha.fromString("a".repeat(40)).value;
export const revision = new tools.Revision(0);

export const T0 = tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-01T00:00:00Z"));

export const hourHasPassedTimestamp = T0;

export const expectAnyId = expect.stringMatching(
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
);

export const ip = { server: { requestIP: () => ({ address: "127.0.0.1" }) } };

export const revisionHeaders = (revision = 0) => ({
  "if-match": `W/${v.parse(tools.RevisionValue, revision)}`,
});
export const correlationIdHeaders = { "correlation-id": correlationId };

export const headers = (revision = 0) => ({ ...revisionHeaders(revision), ...correlationIdHeaders });

export const actionAvailable: bg.ActionState = { available: true, enabled: true, hints: [] };

export const actionUnavailable: bg.ActionState = { available: false, enabled: false, hints: [] };

export const passageOfTimeStream = v.parse(bg.EventStream, "passage_of_time");
