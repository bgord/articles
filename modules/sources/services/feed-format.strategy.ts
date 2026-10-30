import type * as Ports from "+sources/ports";

export interface FeedFormatStrategy {
  read(document: unknown): Ports.FeedType | null;
}
