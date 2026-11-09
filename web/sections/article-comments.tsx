import * as bg from "@bgord/ui";
import { MessageSquare } from "lucide-react";
import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ArticleOpenLink } from "./article-open-link";

export function ArticleComments(props: ArticleListItem<ArticleListSource>) {
  const t = bg.useTranslations();
  const shortcut = useArticleShortcut<HTMLAnchorElement>(ShortcutDefinitions.OpenComments, props.id);

  if (!props.open.comments) return null;

  return (
    <ArticleOpenLink
      aria-label={t("article.comments.cta")}
      articleId={props.id}
      data-color="neutral-500"
      data-cross="center"
      data-hover-color="neutral-100"
      data-stack="x"
      href={props.open.comments}
      open={ArticleOpenTargetOptions.comments}
      ref={shortcut.ref}
      title={t("article.comments.cta")}
    >
      <MessageSquare data-size="xs" />
    </ArticleOpenLink>
  );
}
