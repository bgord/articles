import * as bg from "@bgord/ui";
import type { ArticleTitleBlacklistResponse } from "../../modules/articles/queries/list-article-title-blacklist";
import type { ArticleListResponse } from "../../modules/articles/queries/list-unread-articles";

export class Articles {
  static async listUnread(request: Request | null): Promise<ArticleListResponse> {
    return bg.ApiClient.json<ArticleListResponse>("/api/articles/unread", request, { data: [] });
  }

  static async listTitleBlacklist(request: Request | null): Promise<ArticleTitleBlacklistResponse> {
    return bg.ApiClient.json<ArticleTitleBlacklistResponse>("/api/articles/title-blacklist", request, {
      data: [],
    });
  }
}
