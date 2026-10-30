import * as bg from "@bgord/ui";
import { FileCheck, FileText, FileX } from "lucide-react";
import type {
  NewspaperListArticle,
  NewspaperListSentArticle,
} from "../../modules/newspapers/queries/list-newspapers";
import { NewspaperArticleInclusionOptions } from "../../modules/newspapers/value-objects/newspaper-article-inclusion-options";
import * as ui from "../components";

const icons = {
  [NewspaperArticleInclusionOptions.included]: FileCheck,
  [NewspaperArticleInclusionOptions.skipped]: FileX,
};

export function NewspaperArticleRow(props: NewspaperListArticle | NewspaperListSentArticle) {
  const t = bg.useTranslations();

  const inclusion = "inclusion" in props ? props.inclusion : null;
  const skipped = inclusion === NewspaperArticleInclusionOptions.skipped;
  const Icon = inclusion ? icons[inclusion] : FileText;

  return (
    <li data-cross="center" data-fs="sm" data-minw="0" data-stack="x" {...ui.Gap.cluster}>
      <Icon data-color="neutral-600" data-shrink="0" data-size="sm" />

      <ui.ExternalLink
        data-color={skipped ? "neutral-600" : "neutral-200"}
        data-hover-color="neutral-0"
        data-minw="0"
        data-transform="truncate"
        href={props.url}
        style={skipped ? { textDecoration: "line-through" } : undefined}
        title={props.title ?? props.url}
      >
        {props.title ?? props.url}
      </ui.ExternalLink>

      {skipped && (
        <span data-color="neutral-500" data-fs="xs" data-ml="auto" data-shrink="0">
          {t("newspaper.article.skipped")}
        </span>
      )}
    </li>
  );
}
