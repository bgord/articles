import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { FileTypeDetectorCompositeStrategy } from "./file-type-detector-composite.strategy";
import { SourceIconReaderFileTypeAdapter } from "./source-icon-reader-file-type.adapter";
import { SourceIconReaderNoopAdapter } from "./source-icon-reader-noop.adapter";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export function createSourceIconReader(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Sources.Ports.SourceIconReaderPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new SourceIconReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new SourceIconReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new SourceIconReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new SourceIconReaderFileTypeAdapter({
      WebPageFetcher: deps.WebPageFetcher,
      FileTypeDetector: new FileTypeDetectorCompositeStrategy([
        new bg.FileTypeDetectorMagicBytesStrategy(),
        new bg.FileTypeDetectorSvgStrategy(),
      ]),
    }),
  }[Env.type];
}
