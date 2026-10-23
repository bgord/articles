import * as bg from "@bgord/ui";
import type { ArticleArchiveListResponse } from "../../app/http/articles/article-list-archive";
import type { ArticleUnreadResponse } from "../../app/http/articles/article-list-unread";
import type { ArticleArchivePageConfig } from "../../modules/articles/queries/list-archived-articles";
import type { ArticleTitleBlacklistResponse } from "../../modules/articles/queries/list-article-title-blacklist";

export class Articles {
  static async listUnread(request: Request | null): Promise<ArticleUnreadResponse> {
    return bg.ApiClient.json<ArticleUnreadResponse>("/api/articles/unread", request, {
      data: [],
      actions: { newspaperSend: { available: false, enabled: false, hints: [] } },
    });
  }

  static async listArchive(
    request: Request | null,
    filters: Pick<ArticleArchivePageConfig, "status" | "search" | "before">,
  ): Promise<ArticleArchiveListResponse> {
    return bg.ApiClient.json<ArticleArchiveListResponse>(
      "/api/articles/archive",
      request,
      { data: { entries: [], next: null } },
      { method: "QUERY", body: JSON.stringify(filters) },
    );
  }

  static async listTitleBlacklist(request: Request | null): Promise<ArticleTitleBlacklistResponse> {
    return bg.ApiClient.json<ArticleTitleBlacklistResponse>("/api/articles/title-blacklist", request, {
      data: [],
    });
  }
}
