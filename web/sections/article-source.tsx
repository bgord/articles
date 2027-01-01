import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleSourceTypeEnum } from "../../modules/articles/value-objects/article-source-type";
import { SourceStatusEnum } from "../../modules/sources/value-objects/source-status";
import * as ui from "../components";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import { Globe, Rss } from "../icons";
import * as ShortcutDefinitions from "../services/shortcuts";

export enum ArticleSourceVariant {
  detail = "detail",
  byline = "byline",
}

const byline = { "data-color": "neutral-300", "data-fw": "medium" } as const;

const variants = {
  [ArticleSourceVariant.detail]: { web: {}, rss: { "data-color": "neutral-500" } },
  [ArticleSourceVariant.byline]: { web: byline, rss: byline },
} as const;

export function ArticleSource(
  props: ArticleListItem<ArticleListSource> & { variant?: ArticleSourceVariant },
) {
  const t = bg.useTranslations();
  const tone = variants[props.variant ?? ArticleSourceVariant.detail];
  const shortcut = useArticleShortcut<HTMLAnchorElement>(ShortcutDefinitions.OpenSource, props.id);

  if (props.source.type === ArticleSourceTypeEnum.web) {
    return (
      <span data-cross="center" data-stack="x" {...tone.web} {...ui.Gap.inline}>
        <Globe data-size="xs" />
        {t("article.source.web")}
      </span>
    );
  }

  if (props.source.status === SourceStatusEnum.removed) {
    return (
      <span data-cross="center" data-minw="0" data-stack="x" {...tone.rss} {...ui.Gap.inline}>
        <Rss data-size="xs" />
        <span data-transform="truncate">{props.source.title ?? props.source.url.host}</span>
      </span>
    );
  }

  return (
    <Link
      data-cross="center"
      data-hover-color="neutral-100"
      data-minw="0"
      data-stack="x"
      params={{ sourceId: props.source.sourceId }}
      ref={shortcut.ref}
      to="/sources/$sourceId"
      {...tone.rss}
      {...ui.Gap.inline}
    >
      {props.source.iconUrl === null ? (
        <Rss data-size="xs" />
      ) : (
        <ui.SourceIcon size={12} src={props.source.iconUrl} />
      )}
      <span data-transform="truncate">{props.source.title ?? props.source.url.host}</span>
    </Link>
  );
}
