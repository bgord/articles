import * as bg from "@bgord/ui";
import { Clock, Video } from "lucide-react";
import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleKindEnum } from "../../modules/articles/value-objects/article-kind";
import * as ui from "../components";

export function ArticleReadingTime(props: ArticleListItem<ArticleListSource>) {
  const t = bg.useTranslations();

  if (props.kind === ArticleKindEnum.video) {
    return (
      <span
        aria-label={t("article.kind.video")}
        data-color="neutral-400"
        data-cross="center"
        data-stack="x"
        role="img"
        {...ui.Gap.inline}
      >
        <Video data-size="xs" />
      </span>
    );
  }

  return (
    <span
      data-color="neutral-400"
      data-cross="center"
      data-stack="x"
      data-transform="font-variant-numeric"
      {...ui.Gap.inline}
    >
      <Clock data-size="xs" />
      {props.readingTime === null
        ? t("article.reading_time.unknown")
        : t("article.reading_time", { minutes: props.readingTime })}
    </span>
  );
}
