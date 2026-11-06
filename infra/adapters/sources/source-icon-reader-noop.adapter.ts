import type * as Sources from "+sources";

export class SourceIconReaderNoopAdapter implements Sources.Ports.SourceIconReaderPort {
  async read(_url: Sources.VO.SourceIconUrlType): Promise<Sources.VO.SourceIconFile | null> {
    return null;
  }
}
