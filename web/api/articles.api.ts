import * as bg from "@bgord/ui";
import type { ArticleTitleBlacklistResponse } from "../../modules/articles/queries/list-article-title-blacklist";

export class Articles {
  static async listTitleBlacklist(request: Request | null): Promise<ArticleTitleBlacklistResponse> {
    return bg.ApiClient.json<ArticleTitleBlacklistResponse>("/api/articles/title-blacklist", request, {
      data: [],
    });
  }
}
