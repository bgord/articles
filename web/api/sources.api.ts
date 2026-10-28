import * as bg from "@bgord/ui";
import type { SourceGetResponse } from "../../modules/sources/queries/get-source";
import type { SourceListResponse } from "../../modules/sources/queries/list-sources";
import type { SourceArticleCursorType } from "../../modules/sources/value-objects/source-article-cursor";

export class Sources {
  static async list(request: Request | null): Promise<SourceListResponse> {
    return bg.ApiClient.json<SourceListResponse>("/api/sources", request, { data: [] });
  }

  static async get(request: Request | null, params: { sourceId: string }): Promise<SourceGetResponse | null> {
    return bg.ApiClient.json<SourceGetResponse | null>(`/api/sources/${params.sourceId}`, request, null, {
      method: "QUERY",
    });
  }

  static async articlesPage(
    sourceId: string,
    cursor: SourceArticleCursorType | undefined,
  ): Promise<SourceGetResponse["articles"] | null> {
    const response = await bg.ApiClient.json<SourceGetResponse | null>(
      `/api/sources/${sourceId}`,
      null,
      null,
      {
        method: "QUERY",
        credentials: "include",
        body: JSON.stringify({ cursor }),
      },
    );

    return response?.articles ?? null;
  }
}
