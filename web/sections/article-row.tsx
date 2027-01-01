import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { useArticleDismiss } from "../hooks/use-article-dismiss";
import { useArticleOpenRead } from "../hooks/use-article-open-read";
import { useArticleRead } from "../hooks/use-article-read";
import { ArticleDismiss } from "./article-dismiss";
import { ArticleRead } from "./article-read";
import { ArticleRowBody, ArticleRowBodyVariant } from "./article-row-body";
import { ArticleRowItem } from "./article-row-item";
import { ArticleSwipe } from "./article-swipe";

export function ArticleRow(props: ArticleUnreadItem) {
  const t = bg.useTranslations();
  const read = useArticleRead(props);
  const dismiss = useArticleDismiss(props);

  // A settled row stays on the list until the inbox reloads
  const decided = [read, dismiss].some((mutation) => mutation.isLoading || mutation.isDone);

  useArticleOpenRead(props, read, { enabled: !decided });

  return (
    <ArticleRowItem article={props} data-cross="stretch" data-position="relative" {...ui.Spacing.rowArticle}>
      <ArticleSwipe dismiss={dismiss} read={read}>
        <ArticleRowBody {...props} variant={ArticleRowBodyVariant.interactive}>
          {read.isError && (
            <output aria-live="assertive" data-fs="xs" data-tone="danger">
              {t("article.read.error")}
            </output>
          )}

          {dismiss.isError && (
            <output aria-live="assertive" data-fs="xs" data-tone="danger">
              {t("article.dismiss.error")}
            </output>
          )}
        </ArticleRowBody>
      </ArticleSwipe>

      <div
        data-bottom="2"
        data-md-bottom="3"
        data-position="absolute"
        data-right="0"
        data-stack="x"
        data-visible="row-active"
      >
        <ArticleRead {...props} mutation={read} />
        <ArticleDismiss {...props} mutation={dismiss} />
      </div>
    </ArticleRowItem>
  );
}
