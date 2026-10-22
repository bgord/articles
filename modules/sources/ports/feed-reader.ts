import type * as tools from "@bgord/tools";
import type * as VO from "+sources/value-objects";

export const FeedReaderError = { Unreadable: "source.feed.unreadable" };

export type FeedItemType = { url: string; publishedAt?: tools.TimestampValueType };

export interface FeedReaderPort {
  read(url: VO.SourceUrlType): Promise<ReadonlyArray<FeedItemType>>;
}
