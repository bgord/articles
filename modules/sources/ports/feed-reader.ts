import type * as VO from "+sources/value-objects";

export const FeedReaderError = { Unreadable: "source.feed.unreadable" };

export type FeedItemType = {
  url: string;
  title?: string;
  commentsUrl?: string;
  publishedAt?: VO.FeedItemPublishedAtType;
};

export type FeedType = { title?: VO.SourceTitleType; items: ReadonlyArray<FeedItemType> };

export interface FeedReaderPort {
  read(url: VO.SourceUrlValueType): Promise<FeedType>;
}
