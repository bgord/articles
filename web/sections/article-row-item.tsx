import * as bg from "@bgord/ui";
import { useEffect, useRef } from "react";
import type { ArticleCuesType } from "../../app/services/article-cues";
import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import * as ui from "../components";
import { useArticleCursorActive } from "../hooks/use-article-cursor";

export function ArticleRowItem(
  props: React.JSX.IntrinsicElements["li"] & {
    article: ArticleListItem<ArticleListSource> & { cues: ArticleCuesType };
  },
) {
  const t = bg.useTranslations();
  const { article, ...rest } = props;

  const active = useArticleCursorActive(article.id);
  const item = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (active) item.current?.scrollIntoView({ block: "center" });
  }, [active]);

  return (
    <li
      aria-current={active ? "true" : undefined}
      aria-label={article.title ?? article.url.full}
      data-bcb="alpha-subtle"
      data-bg={active ? "alpha-subtle" : undefined}
      data-bsb="solid"
      data-bwb="hairline"
      data-stack="x"
      ref={item}
      style={{ scrollMarginTop: "-100px" }}
      title={t(ui.InterestRailTitle[article.cues.band], ui.InterestRailVariables(article.cues.interest))}
      {...rest}
    />
  );
}
