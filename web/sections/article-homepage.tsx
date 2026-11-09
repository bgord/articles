import * as bg from "@bgord/ui";
import { House } from "lucide-react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ArticleOpenLink } from "./article-open-link";

export function ArticleHomepage(props: ArticleUnreadItem) {
  const t = bg.useTranslations();
  const shortcut = useArticleShortcut<HTMLAnchorElement>(ShortcutDefinitions.OpenHomepage, props.id);

  return (
    <ArticleOpenLink
      aria-label={t("article.homepage.cta")}
      articleId={props.id}
      data-color="neutral-500"
      data-cross="center"
      data-hover-color="neutral-100"
      {...(!props.title && { "data-mt": "0-5" })}
      data-shrink="0"
      data-stack="x"
      href={props.open.homepage}
      open={ArticleOpenTargetOptions.homepage}
      ref={shortcut.ref}
      title={t("article.homepage.cta")}
    >
      <House data-size="xs" />
    </ArticleOpenLink>
  );
}
