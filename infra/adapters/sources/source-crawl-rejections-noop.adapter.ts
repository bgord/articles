import type * as Sources from "+sources";

export class SourceCrawlRejectionsNoopAdapter implements Sources.Ports.SourceCrawlRejectionsPort {
  async get(_sourceId: Sources.VO.SourceIdType, _url: string): Promise<string | null> {
    return null;
  }

  async add(_sourceId: Sources.VO.SourceIdType, _url: string, _reason: string): Promise<void> {}
}
