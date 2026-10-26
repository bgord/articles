import * as bg from "@bgord/ui";
import { MessageSquare } from "lucide-react";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";

export function ArticleComments(props: ArticleListItem) {
  const t = bg.useTranslations();

  if (!props.commentsUrl) return null;

  return (
    <a
      aria-label={t("article.comments.cta")}
      data-color="neutral-500"
      data-cross="center"
      data-hover-color="neutral-100"
      data-stack="x"
      href={props.commentsUrl}
      onClick={() =>
        fetch(`/api/articles/${props.id}/open`, {
          method: "POST",
          credentials: "include",
          keepalive: true,
          body: JSON.stringify({ target: ArticleOpenTargetOptions.comments }),
        })
      }
      rel="noopener noreferrer"
      target="_blank"
      title={t("article.comments.cta")}
    >
      <MessageSquare data-size="xs" />
    </a>
  );
}
