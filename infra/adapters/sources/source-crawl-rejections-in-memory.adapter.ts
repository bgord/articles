import type * as Sources from "+sources";

export class SourceCrawlRejectionsInMemoryAdapter implements Sources.Ports.SourceCrawlRejectionsPort {
  private readonly rejected = new Set<string>();

  async has(sourceId: Sources.VO.SourceIdType, url: string): Promise<boolean> {
    return this.rejected.has(`${sourceId}:${url}`);
  }

  async add(sourceId: Sources.VO.SourceIdType, url: string): Promise<void> {
    this.rejected.add(`${sourceId}:${url}`);
  }
}
