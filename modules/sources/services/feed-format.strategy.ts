import type * as Ports from "+sources/ports";

export type FeedFormatType = Omit<Ports.FeedType, "title"> & { title?: string };

export interface FeedFormatStrategy {
  read(document: unknown): FeedFormatType | null;
}
