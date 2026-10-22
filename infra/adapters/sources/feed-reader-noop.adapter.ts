import type * as Sources from "+sources";

export class FeedReaderNoopAdapter implements Sources.Ports.FeedReaderPort {
  async read(_url: Sources.VO.SourceUrlType): Promise<ReadonlyArray<Sources.Ports.FeedItemType>> {
    return [];
  }
}
