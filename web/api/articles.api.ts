import type * as tools from "@bgord/tools";
import * as bg from "@bgord/ui";
import type { ArticleArchiveListResponse } from "../../app/http/articles/article-list-archive";
import type { ArticleUnreadResponse } from "../../app/http/articles/article-list-unread";
import type { ArticleArchivePageConfig } from "../../modules/articles/queries/list-archived-articles";
import type { ArticleHostBlacklistResponse } from "../../modules/articles/queries/list-article-host-blacklist";
import type { ArticleTitleBlacklistResponse } from "../../modules/articles/queries/list-article-title-blacklist";
import type { ArticleIdType } from "../../modules/articles/value-objects/article-id";
import type { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import type { ArticleUnreadCursorType } from "../../modules/articles/value-objects/article-unread-cursor";

export class Articles {
  static async listUnread(request: Request | null): Promise<ArticleUnreadResponse> {
    return bg.ApiClient.json<ArticleUnreadResponse>(
      "/api/articles/unread",
      request,
      {
        data: { entries: [], next: null },
        count: 0 as tools.IntegerNonNegativeType,
        actions: { newspaperSend: { available: false, enabled: false, hints: [] } },
      },
      { method: "QUERY" },
    );
  }

  static async unreadPage(
    cursor: ArticleUnreadCursorType | undefined,
  ): Promise<ArticleUnreadResponse["data"] | null> {
    const response = await bg.ApiClient.json<ArticleUnreadResponse | null>(
      "/api/articles/unread",
      null,
      null,
      {
        method: "QUERY",
        credentials: "include",
        body: JSON.stringify({ cursor }),
      },
    );

    return response?.data ?? null;
  }

  static async open(articleId: ArticleIdType, target: ArticleOpenTargetOptions): Promise<Response> {
    return fetch(`/api/articles/${articleId}/open`, {
      method: "POST",
      credentials: "include",
      keepalive: true,
      body: JSON.stringify({ target }),
    });
  }

  static async listArchive(
    request: Request | null,
    filters: Pick<ArticleArchivePageConfig, "status" | "favorite" | "search" | "cursor">,
  ): Promise<ArticleArchiveListResponse> {
    return bg.ApiClient.json<ArticleArchiveListResponse>(
      "/api/articles/archive",
      request,
      { data: { entries: [], next: null }, count: 0 as tools.IntegerNonNegativeType },
      { method: "QUERY", body: JSON.stringify(filters) },
    );
  }

  static async archivePage(
    filters: Pick<ArticleArchivePageConfig, "status" | "favorite" | "search" | "cursor">,
  ): Promise<ArticleArchiveListResponse["data"] | null> {
    const response = await bg.ApiClient.json<ArticleArchiveListResponse | null>(
      "/api/articles/archive",
      null,
      null,
      { method: "QUERY", credentials: "include", body: JSON.stringify(filters) },
    );

    return response?.data ?? null;
  }

  static async listTitleBlacklist(request: Request | null): Promise<ArticleTitleBlacklistResponse> {
    return bg.ApiClient.json<ArticleTitleBlacklistResponse>("/api/articles/title-blacklist", request, {
      data: [],
    });
  }

  static async listHostBlacklist(request: Request | null): Promise<ArticleHostBlacklistResponse> {
    return bg.ApiClient.json<ArticleHostBlacklistResponse>("/api/articles/host-blacklist", request, {
      data: [],
    });
  }
}
