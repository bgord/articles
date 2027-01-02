import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { recordArticleOpen } from "../services/article-open";
import * as ShortcutDefinitions from "../services/shortcuts";
import { useArticleCursorActive } from "./use-article-cursor";

export function useArticleOpenRead(
  article: ArticleUnreadItem,
  read: bg.UseMutationReturnType,
  options: { enabled: boolean },
) {
  const active = useArticleCursorActive(article.id);

  const openRead = (target: ArticleOpenTargetOptions, url: string | null) => {
    if (!url) return;

    window.open(url, "_blank", "noopener,noreferrer");
    recordArticleOpen(article.id, target);
    void read.mutate();
  };

  bg.useShortcuts(
    {
      [ShortcutDefinitions.OpenArticleRead.trigger]: () =>
        openRead(ArticleOpenTargetOptions.article, article.open.article),
      [ShortcutDefinitions.OpenCommentsRead.trigger]: () =>
        openRead(ArticleOpenTargetOptions.comments, article.open.comments),
    },
    { enabled: active && options.enabled },
  );
}
