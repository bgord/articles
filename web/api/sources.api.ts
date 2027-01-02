import type { SourceGetHttpResponse } from "../../app/http/sources/source-get";
import type { SourceListResponse } from "../../modules/sources/queries/list-sources";
import type { SourceArticleCursorType } from "../../modules/sources/value-objects/source-article-cursor";
import { api, apiFor, jsonOr } from "./client";

export class Sources {
  static async list(request: Request | null): Promise<SourceListResponse> {
    return jsonOr(apiFor(request).sources.$get(), { data: [] });
  }

  static async get(
    request: Request | null,
    params: { sourceId: string },
  ): Promise<SourceGetHttpResponse | null> {
    return jsonOr(apiFor(request).sources[":sourceId"].$query({ param: params, json: {} }), null);
  }

  static async articlesPage(
    sourceId: string,
    cursor: SourceArticleCursorType | undefined,
  ): Promise<SourceGetHttpResponse["articles"] | null> {
    const response = await jsonOr(
      api.sources[":sourceId"].$query({ param: { sourceId }, json: { cursor } }),
      null,
    );

    return response?.articles ?? null;
  }
}
