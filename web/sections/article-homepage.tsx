import * as bg from "@bgord/ui";
import { House } from "lucide-react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";

export function ArticleHomepage(props: ArticleUnreadItem) {
  const t = bg.useTranslations();

  return (
    <a
      aria-label={t("article.homepage.cta")}
      className="c-button"
      data-variant="icon"
      href={new URL(props.url).origin}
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
      <House data-size="sm" />
    </a>
  );
}
