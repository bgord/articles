import type * as tools from "@bgord/tools";
import type { ArticleArchiveListResponse } from "../../app/http/articles/article-list-archive";
import type { ArticleUnreadResponse } from "../../app/http/articles/article-list-unread";
import type { ArticleArchivePageConfig } from "../../modules/articles/queries/list-archived-articles";
import type { ArticleHostBlacklistResponse } from "../../modules/articles/queries/list-article-host-blacklist";
import type { ArticleTitleBlacklistResponse } from "../../modules/articles/queries/list-article-title-blacklist";
import type { ArticleIdType } from "../../modules/articles/value-objects/article-id";
import type { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import type { ArticleUnreadCursorType } from "../../modules/articles/value-objects/article-unread-cursor";
import { api, apiFor, jsonOr } from "./client";

type ArchiveFilters = Pick<ArticleArchivePageConfig, "status" | "favorite" | "search" | "cursor">;

export class Articles {
  static async listUnread(request: Request | null): Promise<ArticleUnreadResponse> {
    return jsonOr(apiFor(request).articles.unread.$query({ json: {} }), {
      data: { entries: [], next: null },
      actions: { newspaperSend: { available: false, enabled: false, hints: [] } },
    });
  }

  static async unreadPage(
    cursor: ArticleUnreadCursorType | undefined,
  ): Promise<ArticleUnreadResponse["data"] | null> {
    const response = await jsonOr(api.articles.unread.$query({ json: { cursor } }), null);

    return response?.data ?? null;
  }

  static async open(articleId: ArticleIdType, target: ArticleOpenTargetOptions) {
    return api.articles[":articleId"].open.$post(
      { param: { articleId }, json: { target } },
      { init: { keepalive: true } },
    );
  }

  static async listArchive(
    request: Request | null,
    filters: ArchiveFilters,
  ): Promise<ArticleArchiveListResponse> {
    return jsonOr(apiFor(request).articles.archive.$query({ json: filters }), {
      data: { entries: [], next: null },
      count: 0 as tools.IntegerNonNegativeType,
    });
  }

  static async archivePage(filters: ArchiveFilters): Promise<ArticleArchiveListResponse["data"] | null> {
    const response = await jsonOr(api.articles.archive.$query({ json: filters }), null);

    return response?.data ?? null;
  }

  static async listTitleBlacklist(request: Request | null): Promise<ArticleTitleBlacklistResponse> {
    return jsonOr(apiFor(request).articles["title-blacklist"].$get(), { data: [] });
  }

  static async listHostBlacklist(request: Request | null): Promise<ArticleHostBlacklistResponse> {
    return jsonOr(apiFor(request).articles["host-blacklist"].$get(), { data: [] });
  }
}
