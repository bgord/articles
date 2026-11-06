import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";

type Dependencies = {
  WebPageFetcher: bg.WebPageFetcherPort;
  FileTypeDetector: bg.FileTypeDetectorStrategy;
};

export class SourceIconReaderFileTypeAdapter implements Sources.Ports.SourceIconReaderPort {
  constructor(private readonly deps: Dependencies) {}

  async read(url: Sources.VO.SourceUrlType): Promise<Sources.Ports.SourceIconFile | null> {
    try {
      const response = await this.deps.WebPageFetcher.fetch(url);

      if (!response.ok) return null;

      const file = new File([await response.arrayBuffer()], "icon");

      if (tools.Size.fromBytes(file.size).isGreaterThan(Sources.VO.SourceIcon.MaxSize)) return null;

      const contentType = await this.deps.FileTypeDetector.detect(file);

      if (!(contentType && Sources.VO.SourceIcon.MimeRegistry.hasMime(contentType))) return null;

      return { bytes: new Uint8Array(await file.arrayBuffer()), contentType };
    } catch {
      return null;
    }
  }
}
