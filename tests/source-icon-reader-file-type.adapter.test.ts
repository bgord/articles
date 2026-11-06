import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { FileTypeDetectorCompositeStrategy } from "+infra/adapters/sources/file-type-detector-composite.strategy";
import { SourceIconReaderFileTypeAdapter } from "+infra/adapters/sources/source-icon-reader-file-type.adapter";
import * as mocks from "./mocks";

describe("SourceIconReaderFileTypeAdapter", () => {
  const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 404 }));
  const adapter = new SourceIconReaderFileTypeAdapter({
    WebPageFetcher,
    FileTypeDetector: new FileTypeDetectorCompositeStrategy([
      new bg.FileTypeDetectorMagicBytesStrategy(),
      new bg.FileTypeDetectorSvgStrategy(),
    ]),
  });

  test("happy path - png", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(mocks.sourceIconPngBytes));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual({ bytes: mocks.sourceIconPngBytes, contentType: tools.Mimes.png.mime });
  });

  test("happy path - ico", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(mocks.sourceIconIcoBytes));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual({ bytes: mocks.sourceIconIcoBytes, contentType: tools.Mimes.ico.mime });
  });

  test("happy path - jpeg", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(mocks.sourceIconJpegBytes));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual({ bytes: mocks.sourceIconJpegBytes, contentType: tools.Mimes.jpg.mime });
  });

  test("happy path - svg", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(mocks.sourceIconSvgBytes));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual({ bytes: mocks.sourceIconSvgBytes, contentType: tools.Mimes.svg.mime });
  });

  test("happy path - content type comes from the file, not the response", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(
      new Response(mocks.sourceIconPngBytes, { headers: { "content-type": "image/svg+xml" } }),
    );

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result?.contentType).toEqual(tools.Mimes.png.mime);
  });

  test("happy path - exactly the maximum size", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(mocks.sourceIconAtMaxSize));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result?.contentType).toEqual(tools.Mimes.jpg.mime);
  });

  test("over the maximum size", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(mocks.sourceIconOverMaxSize));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual(null);
  });

  test("detected type outside the allowlist", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(mocks.sourceIconPdf));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual(null);
  });

  test("webp", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(mocks.sourceIconWebp));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual(null);
  });

  test("html", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(mocks.sourceIconHtml));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual(null);
  });

  test("empty response", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(null));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual(null);
  });

  test("server error", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(
      new Response(mocks.sourceIconPngBytes, { status: 500 }),
    );

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual(null);
  });

  test("fetch error", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual(null);
  });

  test("body read error", async () => {
    using _ = spyOn(WebPageFetcher, "fetch").mockResolvedValue(
      new Response(
        new ReadableStream({
          start(controller) {
            controller.error(new Error("network"));
          },
        }),
      ),
    );

    const result = await adapter.read(mocks.sourceIconUrl);

    expect(result).toEqual(null);
  });
});
