import * as bg from "@bgord/ui";
import { NewspaperArticleCountMax } from "../../modules/newspapers/value-objects/newspaper-article-count";
import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";
import { NewspaperStart } from "./newspaper-start";

export function InboxHeader() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();

  return (
    <div data-stack="y" {...ui.Gap.inline}>
      <div data-cross="center" data-stack="x" {...ui.Gap.related}>
        <h1 data-cross="center" data-stack="x">
          {t("app.inbox")}

          {articles.data.entries.length > 0 && (
            <span
              data-color="neutral-500"
              data-fs="base"
              data-fw="medium"
              data-lh="none"
              data-ml="2"
              data-transform="font-variant-numeric"
            >
              {articles.data.entries.length}
            </span>
          )}
        </h1>

        <NewspaperStart />
      </div>

      {newspaper.active && (
        <p data-color="neutral-500" data-fs="sm">
          {t("inbox.newspaper.hint", { max: NewspaperArticleCountMax })}
        </p>
      )}
    </div>
  );
}
