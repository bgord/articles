import type { SourceGetHttpResponse } from "../../app/http/sources/source-get";
import type { SourceListResponse } from "../../modules/sources/queries/list-sources";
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
}
