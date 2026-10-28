import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { Clock, Globe, Rss, Video } from "lucide-react";
import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleKindEnum } from "../../modules/articles/value-objects/article-kind";
import { ArticleSourceTypeEnum } from "../../modules/articles/value-objects/article-source-type";
import { SourceStatusEnum } from "../../modules/sources/value-objects/source-status";
import * as ui from "../components";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ArticleComments } from "./article-comments";

export function ArticleMeta(props: ArticleListItem<ArticleListSource>) {
  const t = bg.useTranslations();
  const shortcut = useArticleShortcut<HTMLAnchorElement>(ShortcutDefinitions.OpenSource, props.id);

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
      {props.kind === ArticleKindEnum.video && (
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
      )}

      {props.kind === ArticleKindEnum.article && (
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
      )}

      {props.source.type === ArticleSourceTypeEnum.rss &&
        props.source.status === SourceStatusEnum.removed && (
          <span data-color="neutral-500" data-cross="center" data-stack="x" {...ui.Gap.inline}>
            <Rss data-size="xs" />
            {props.source.url.host}
          </span>
        )}

      {props.source.type === ArticleSourceTypeEnum.rss && props.source.status === SourceStatusEnum.active && (
        <Link
          data-color="neutral-500"
          data-cross="center"
          data-hover-color="neutral-100"
          data-stack="x"
          params={{ sourceId: props.source.sourceId }}
          ref={shortcut.ref}
          to="/sources/$sourceId"
          {...ui.Gap.inline}
        >
          <Rss data-size="xs" />
          {props.source.url.host}
        </Link>
      )}

      <ArticleComments {...props} />

      {props.source.type === ArticleSourceTypeEnum.web && (
        <span data-cross="center" data-stack="x" {...ui.Gap.inline}>
          <Globe data-size="xs" />
          {t("article.source.web")}
        </span>
      )}

      <bg.DateTime data-transform="font-variant-numeric" format="ago" value={props.createdAt} />
    </div>
  );
}
