import * as bg from "@bgord/ui";
import { useId } from "react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";
import { ArticleRowBody, ArticleRowBodyVariant } from "./article-row-body";

export function ArticleRowSelect(props: ArticleUnreadItem) {
  const t = bg.useTranslations();
  const id = useId();
  const newspaper = useNewspaper();

  const selected = newspaper.articleIds.includes(props.id);
  const locked = newspaper.full && !selected;

  return (
    <li
      aria-label={props.title ?? props.url.full}
      data-bcb="alpha-subtle"
      data-bg={selected ? "alpha-subtle" : undefined}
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
      <label
        data-cross="stretch"
        data-cursor={locked ? "not-allowed" : "pointer"}
        data-grow="1"
        data-minw="0"
        data-stack="x"
        htmlFor={id}
        {...ui.Gap.cluster}
      >
        <ArticleRowBody
          {...props}
          variant={locked ? ArticleRowBodyVariant.locked : ArticleRowBodyVariant.selectable}
        />

        <input
          aria-label={t("inbox.newspaper.select", { title: props.title ?? props.url.full })}
          checked={selected}
          className="c-checkbox"
          data-self="start"
          data-shrink="0"
          disabled={locked}
          id={id}
          onChange={() => newspaper.toggle(props.id)}
          type="checkbox"
        />
      </label>
    </li>
  );
}
