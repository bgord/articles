import * as bg from "@bgord/ui";
import { House } from "lucide-react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";

export function ArticleHomepage(props: ArticleUnreadItem) {
  const t = bg.useTranslations();

  return (
    <a
      aria-label={t("article.homepage.cta")}
      data-color="neutral-500"
      data-cross="center"
      data-hover-color="neutral-100"
      {...(!props.title && { "data-mt": "0-5" })}
      data-shrink="0"
      data-stack="x"
      href={props.homepage.url}
      onClick={() =>
        fetch(`/api/articles/${props.id}/open`, {
          method: "POST",
          credentials: "include",
          keepalive: true,
          body: JSON.stringify({ target: ArticleOpenTargetOptions.homepage }),
        })
      }
      rel="noopener noreferrer"
      target="_blank"
      title={t("article.homepage.cta")}
    >
      <House data-size="xs" />
    </a>
  );
}
