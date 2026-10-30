import * as bg from "@bgord/ui";
import type { NewspaperListItem } from "../../modules/newspapers/queries/list-newspapers";
import { NewspaperArticleInclusionOptions } from "../../modules/newspapers/value-objects/newspaper-article-inclusion-options";
import { NewspaperStatusEnum } from "../../modules/newspapers/value-objects/newspaper-status";
import * as ui from "../components";
import { NewspaperArticleRow } from "./newspaper-article-row";
import { NewspaperFailure } from "./newspaper-failure";
import { NewspaperStatusBadge } from "./newspaper-status-badge";

export function NewspaperCard(props: NewspaperListItem) {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();
  const date = bg.useDateTime({ value: props.createdAt, format: "ago" });

  const skipped =
    props.status === NewspaperStatusEnum.sent
      ? props.articles.filter((article) => article.inclusion === NewspaperArticleInclusionOptions.skipped)
          .length
      : 0;

  const failed = props.status === NewspaperStatusEnum.failed;

  return (
    <li
      className="c-card"
      data-bc={failed ? "danger-900" : undefined}
      data-variant="flat"
      {...ui.Spacing.surface}
    >
      <details data-marker={failed ? "danger" : undefined}>
        <summary data-cross="center" data-stack="x" {...ui.Gap.cluster}>
          <span data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
            <time
              data-color="neutral-100"
              data-fs="sm"
              data-fw="semibold"
              data-transform="font-variant-numeric"
              dateTime={date.dateTime}
              suppressHydrationWarning
            >
              {date.full}
            </time>

            <span data-color="neutral-500" data-fs="xs" data-fw="regular" data-stack="x" {...ui.Gap.related}>
              <span>
                {t("newspaper.articles.count", {
                  count: props.articles.length,
                  noun: pluralize({
                    value: props.articles.length,
                    singular: t("newspaper.articles.noun.singular"),
                    plural: t("newspaper.articles.noun.plural"),
                    genitive: t("newspaper.articles.noun.genitive"),
                  }),
                })}
              </span>

              {skipped > 0 && <span>{t("newspaper.articles.skipped", { count: skipped })}</span>}

              <bg.DateTime format="ago" value={props.createdAt} />
            </span>
          </span>

          <NewspaperStatusBadge status={props.status} />
        </summary>

        <ul data-mt="3" data-pl="5" data-stack="y" {...ui.Gap.cluster}>
          {props.articles.map((article) => (
            <NewspaperArticleRow key={article.id} {...article} />
          ))}
        </ul>
      </details>

      {props.status === NewspaperStatusEnum.failed && <NewspaperFailure reason={props.reason} />}
    </li>
  );
}
