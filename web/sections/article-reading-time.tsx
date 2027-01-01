import * as bg from "@bgord/ui";
import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleKindEnum } from "../../modules/articles/value-objects/article-kind";

export function ArticleReadingTime(props: ArticleListItem<ArticleListSource>) {
  const t = bg.useTranslations();

  if (props.kind === ArticleKindEnum.video) {
    return <span data-color="neutral-400">{t("article.kind.video")}</span>;
  }

  if (props.readingTime === null) return null;

  return (
    <span data-color="neutral-400" data-transform="font-variant-numeric">
      {t("article.reading_time", { minutes: props.readingTime })}
    </span>
  );
}
