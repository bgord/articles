import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { ArticleDismiss } from "./article-dismiss";
import { ArticleRead } from "./article-read";
import { ArticleRowBody, ArticleRowBodyVariant } from "./article-row-body";

export function ArticleRow(props: ArticleUnreadItem) {
  const t = bg.useTranslations();

  return (
    <li
      aria-label={props.title ?? props.url.full}
      data-bcb="alpha-subtle"
      data-bsb="solid"
      data-bwb="hairline"
      data-cross="stretch"
      data-stack="x"
      title={t(
        ui.InterestRailTitle[props.assessments.band],
        ui.InterestRailVariables(props.assessments.interest),
      )}
      {...ui.Spacing.row}
    >
      <ArticleRowBody {...props} variant={ArticleRowBodyVariant.interactive} />

      <div data-md-stack="y" data-self="start" data-shrink="0" data-stack="x">
        <ArticleRead {...props} />
        <ArticleDismiss {...props} />
      </div>
    </li>
  );
}
