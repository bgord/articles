import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { SourceIconReaderHttpAdapter } from "./source-icon-reader-http.adapter";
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
    [bg.NodeEnvironmentEnum.production]: new SourceIconReaderHttpAdapter({
      WebPageFetcher: deps.WebPageFetcher,
      FileTypeDetector: new bg.FileTypeDetectorCompositeStrategy([
        new bg.FileTypeDetectorMagicBytesStrategy(),
        new bg.FileTypeDetectorSvgStrategy(),
      ]),
    }),
  }[Env.type];
}
