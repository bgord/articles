import * as bg from "@bgord/ui";
import { useEffect, useRef } from "react";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { useArticleCursorActive } from "../hooks/use-article-cursor";

export function ArticleRowItem(
  props: React.JSX.IntrinsicElements["li"] & { article: ArticleUnreadItem | ArticleArchiveEntry },
) {
  const t = bg.useTranslations();
  const { article, ...rest } = props;

  const active = useArticleCursorActive(article.id);
  const item = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (active) item.current?.scrollIntoView({ block: "nearest" });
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
      style={{ scrollMarginTop: bg.Rhythm(70).times(1).px }}
      title={t(
        ui.InterestRailTitle[article.assessments.band],
        ui.InterestRailVariables(article.assessments.interest),
      )}
      {...rest}
    />
  );
}
