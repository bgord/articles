import * as bg from "@bgord/ui";
import type { ArticleUnreadResponse } from "../../app/http/articles/article-list-unread";
import type { ArticleTitleBlacklistResponse } from "../../modules/articles/queries/list-article-title-blacklist";

export class Articles {
  static async listUnread(request: Request | null): Promise<ArticleUnreadResponse> {
    return bg.ApiClient.json<ArticleUnreadResponse>("/api/articles/unread", request, { data: [] });
  }

  static async listTitleBlacklist(request: Request | null): Promise<ArticleTitleBlacklistResponse> {
    return bg.ApiClient.json<ArticleTitleBlacklistResponse>("/api/articles/title-blacklist", request, {
      data: [],
    });
  }
}
