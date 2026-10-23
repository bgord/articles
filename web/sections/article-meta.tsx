import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { Clock, Link as LinkIcon, Rss } from "lucide-react";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleSourceTypeEnum } from "../../modules/articles/value-objects/article-source-type";
import * as ui from "../components";

export function ArticleMeta(props: ArticleListItem) {
  const t = bg.useTranslations();

  return (
    <div
      data-color="neutral-600"
      data-cross="center"
      data-fs="xs"
      data-mt="1"
      data-stack="x"
      data-wrap="wrap"
      {...ui.Gap.block}
    >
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

      <bg.DateTime data-transform="font-variant-numeric" format="ago" value={props.createdAt} />

      {props.source.type === ArticleSourceTypeEnum.rss && (
        <Link
          data-color="neutral-500"
          data-cross="center"
          data-hover-color="neutral-100"
          data-stack="x"
          params={{ sourceId: props.source.sourceId }}
          to="/sources/$sourceId"
          {...ui.Gap.inline}
        >
          <Rss data-size="xs" />
          {props.source.url.host}
        </Link>
      )}

      {props.source.type === ArticleSourceTypeEnum.web && (
        <span data-cross="center" data-stack="x" {...ui.Gap.inline}>
          <LinkIcon data-size="xs" />
          {t("article.source.web")}
        </span>
      )}
    </div>
  );
}
