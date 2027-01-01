import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleKindEnum } from "../../modules/articles/value-objects/article-kind";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { BookOpen, Play } from "../icons";
import { ArticleButton } from "./article-button";

const kinds = {
  [ArticleKindEnum.article]: { Icon: BookOpen, label: "article.open.cta" },
  [ArticleKindEnum.video]: { Icon: Play, label: "article.watch.cta" },
} as const;

export function ArticleOpen(props: ArticleUnreadItem) {
  const t = bg.useTranslations();

  const { Icon, label } = kinds[props.kind];
  const readingTime =
    props.kind === ArticleKindEnum.video || props.readingTime === null
      ? null
      : t("article.reading_time", { minutes: props.readingTime });

  return (
    <ArticleButton
      aria-label={readingTime ? `${t(label)}, ${readingTime}` : t(label)}
      articleId={props.id}
      data-transform="font-variant-numeric"
      href={props.open.article}
      open={ArticleOpenTargetOptions.article}
      title={t(label)}
    >
      <Icon data-size="sm" />
      {readingTime}
    </ArticleButton>
  );
}
