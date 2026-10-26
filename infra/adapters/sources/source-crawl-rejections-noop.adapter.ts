import type * as Sources from "+sources";

export class SourceCrawlRejectionsNoopAdapter implements Sources.Ports.SourceCrawlRejectionsPort {
  async has(_sourceId: Sources.VO.SourceIdType, _url: string): Promise<boolean> {
    return false;
  }

  async add(_sourceId: Sources.VO.SourceIdType, _url: string): Promise<void> {}
}
