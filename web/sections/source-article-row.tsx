import * as bg from "@bgord/ui";
import type { SourceArticle } from "../../modules/sources/queries/get-source";
import * as ui from "../components";

export function SourceArticleRow(props: SourceArticle) {
  return (
    <li
      data-bcb="alpha-subtle"
      data-bsb="solid"
      data-bwb="hairline"
      data-cross="baseline"
      data-fs="sm"
      data-py="3"
      data-stack="x"
      {...ui.Gap.related}
    >
      <a
        data-color="neutral-300"
        data-grow="1"
        data-hover-color="neutral-0"
        data-minw="0"
        data-transform="truncate"
        href={props.url}
        rel="noopener noreferrer"
        target="_blank"
      >
        {props.title ?? props.url}
      </a>

      <bg.DateTime
        data-color="neutral-600"
        data-fs="xs"
        data-shrink="0"
        data-transform="font-variant-numeric"
        format="ago"
        value={props.createdAt}
      />
    </li>
  );
}
