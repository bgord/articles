import type * as Sources from "+sources";

export class FeedReaderNoopAdapter implements Sources.Ports.FeedReaderPort {
  async read(_url: Sources.VO.SourceUrlType): Promise<Sources.Ports.FeedType> {
    return { items: [] };
  }
}
