import type * as Sources from "+sources";

export class SourceIconReaderNoopAdapter implements Sources.Ports.SourceIconReaderPort {
  async read(_url: Sources.VO.SourceIconUrlType): Promise<Sources.Ports.SourceIconFile | null> {
    return null;
  }
}
