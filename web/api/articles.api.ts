import * as bg from "@bgord/ui";
import type { ArticleArchiveListResponse } from "../../app/http/articles/article-list-archive";
import type { ArticleUnreadItem, ArticleUnreadResponse } from "../../app/http/articles/article-list-unread";
import type { ArticleArchivePageConfig } from "../../modules/articles/queries/list-archived-articles";
import type { ArticleHostBlacklistResponse } from "../../modules/articles/queries/list-article-host-blacklist";
import type { ArticleTitleBlacklistResponse } from "../../modules/articles/queries/list-article-title-blacklist";
import type { ArticleIdType } from "../../modules/articles/value-objects/article-id";
import type { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import type { ArticleUnreadCursorType } from "../../modules/articles/value-objects/article-unread-cursor";
import { api, apiFor, jsonOrThrow } from "./client";

type ArchiveFilters = Pick<ArticleArchivePageConfig, "status" | "favorite" | "search" | "cursor">;

type ArticleRevision = Pick<ArticleUnreadItem, "id" | "revision">;

export class Articles {
  static async listUnread(request: Request | null): Promise<ArticleUnreadResponse> {
    return jsonOrThrow(apiFor(request).articles.unread.$query({ json: {} }));
  }

  static async unreadPage(
    cursor: ArticleUnreadCursorType | undefined,
  ): Promise<ArticleUnreadResponse["data"]> {
    const response = await jsonOrThrow(api.articles.unread.$query({ json: { cursor } }));

    return response.data;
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
    return jsonOrThrow(apiFor(request).articles.archive.$query({ json: filters }));
  }

  static async archivePage(filters: ArchiveFilters): Promise<ArticleArchiveListResponse["data"]> {
    const response = await jsonOrThrow(api.articles.archive.$query({ json: filters }));

    return response.data;
  }

  static async listTitleBlacklist(request: Request | null): Promise<ArticleTitleBlacklistResponse> {
    return jsonOrThrow(apiFor(request).articles["title-blacklist"].$get());
  }

  static async listHostBlacklist(request: Request | null): Promise<ArticleHostBlacklistResponse> {
    return jsonOrThrow(apiFor(request).articles["host-blacklist"].$get());
  }

  static async add(url: string) {
    return api.articles.add.$post({ json: { url } });
  }

  static async read(article: ArticleRevision) {
    return api.articles[":articleId"].read.$patch({
      param: { articleId: article.id },
      header: bg.WeakETag.fromRevision(article.revision),
    });
  }

  static async dismiss(article: ArticleRevision) {
    return api.articles[":articleId"].dismiss.$patch({
      param: { articleId: article.id },
      header: bg.WeakETag.fromRevision(article.revision),
    });
  }

  static async restore(article: ArticleRevision) {
    return api.articles[":articleId"].restore.$patch({
      param: { articleId: article.id },
      header: bg.WeakETag.fromRevision(article.revision),
    });
  }

  static async addFavorite(articleId: ArticleIdType) {
    return api.articles[":articleId"].favorite.add.$post({ param: { articleId } });
  }

  static async removeFavorite(articleId: ArticleIdType) {
    return api.articles[":articleId"].favorite.remove.$post({ param: { articleId } });
  }

  static async addTitleBlacklistToken(token: string) {
    return api.articles["title-blacklist"].add.$post({ json: { token } });
  }

  static async removeTitleBlacklistToken(token: string) {
    return api.articles["title-blacklist"].remove.$post({ json: { token } });
  }

  static async addHostBlacklistHost(host: string) {
    return api.articles["host-blacklist"].add.$post({ json: { host } });
  }

  static async removeHostBlacklistHost(host: string) {
    return api.articles["host-blacklist"].remove.$post({ json: { host } });
  }
}
