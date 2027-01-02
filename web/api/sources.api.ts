import * as bg from "@bgord/ui";
import type { SourceGetHttpResponse } from "../../app/http/sources/source-get";
import type { SourceListItem, SourceListResponse } from "../../modules/sources/queries/list-sources";
import type { SourceArticleCursorType } from "../../modules/sources/value-objects/source-article-cursor";
import { ApiError, api, apiFor, jsonOrThrow } from "./client";

export class Sources {
  static async list(request: Request | null): Promise<SourceListResponse> {
    return jsonOrThrow(apiFor(request).sources.$get());
  }

  static async get(
    request: Request | null,
    params: { sourceId: string },
  ): Promise<SourceGetHttpResponse | null> {
    try {
      return await jsonOrThrow(apiFor(request).sources[":sourceId"].$query({ param: params, json: {} }));
    } catch (error) {
      // A malformed id is rejected with 400, no source can have it
      if (error instanceof ApiError && [400, 404].includes(error.status)) return null;
      throw error;
    }
  }

  static async articlesPage(
    sourceId: string,
    cursor: SourceArticleCursorType | undefined,
  ): Promise<SourceGetHttpResponse["articles"]> {
    const response = await jsonOrThrow(
      api.sources[":sourceId"].$query({ param: { sourceId }, json: { cursor } }),
    );

    return response.articles;
  }

  static async add(url: string) {
    return api.sources.add.$post({ json: { url } });
  }

  static async remove(source: Pick<SourceListItem, "id" | "revision">) {
    return api.sources[":sourceId"].remove.$patch({
      param: { sourceId: source.id },
      header: bg.WeakETag.fromRevision(source.revision),
    });
  }
}
