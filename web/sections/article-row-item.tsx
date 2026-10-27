import * as bg from "@bgord/ui";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";

export function ArticleRowItem(
  props: React.JSX.IntrinsicElements["li"] & { article: ArticleUnreadItem | ArticleArchiveEntry },
) {
  const t = bg.useTranslations();
  const { article, ...rest } = props;

  return (
    <li
      aria-label={article.title ?? article.url.full}
      data-bcb="alpha-subtle"
      data-bsb="solid"
      data-bwb="hairline"
      data-stack="x"
      title={t(
        ui.InterestRailTitle[article.assessments.band],
        ui.InterestRailVariables(article.assessments.interest),
      )}
      {...rest}
    />
  );
}
