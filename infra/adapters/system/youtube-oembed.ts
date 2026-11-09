// cSpell:ignore oembed
import type * as bg from "@bgord/bun";
import * as v from "valibot";

export class YoutubeOembed {
  static readonly URL = "https://www.youtube.com/oembed";

  static async read<TSchema extends v.GenericSchema>(
    WebPageFetcher: bg.WebPageFetcherPort,
    url: string,
    schema: TSchema,
  ): Promise<v.InferOutput<TSchema> | null> {
    const response = await WebPageFetcher.fetch(
      `${YoutubeOembed.URL}?url=${encodeURIComponent(url)}&format=json`,
    ).catch(() => null);

    if (!response?.ok) return null;

    const oembed = v.safeParse(schema, await response.json().catch(() => null));

    return oembed.success ? oembed.output : null;
  }
}
