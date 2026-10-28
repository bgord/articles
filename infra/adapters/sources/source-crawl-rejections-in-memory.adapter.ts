import type * as Sources from "+sources";

export class SourceCrawlRejectionsInMemoryAdapter implements Sources.Ports.SourceCrawlRejectionsPort {
  private readonly rejected = new Map<string, string>();

  async get(sourceId: Sources.VO.SourceIdType, url: string): Promise<string | null> {
    return this.rejected.get(`${sourceId}:${url}`) ?? null;
  }

  async add(sourceId: Sources.VO.SourceIdType, url: string, reason: string): Promise<void> {
    this.rejected.set(`${sourceId}:${url}`, reason);
  }
}
