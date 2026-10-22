// cspell:disable
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";
import { userId } from "./auth";
import { commit, correlationId, expectAnyId, T0 } from "./shared";

export const sourceId = v.parse(Sources.VO.SourceId, "8c2d4f1a-6b3e-4a7c-9d5f-1e2a3b4c5d6e");

const sourceStream = v.parse(bg.EventStream, `source_${sourceId}`);

export const sourceUrl = v.parse(Sources.VO.SourceUrl, "https://example.com/feed.xml");

export const GenericSourceAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: sourceStream,
  version: 1,
  commit,
  name: "SOURCE_ADDED_EVENT",
  payload: { sourceId, url: sourceUrl, userId },
} satisfies Sources.Events.SourceAddedEventType;

export const GenericSourceRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: sourceStream,
  version: 1,
  commit,
  name: "SOURCE_REMOVED_EVENT",
  payload: { sourceId, requesterId: userId },
} satisfies Sources.Events.SourceRemovedEventType;
