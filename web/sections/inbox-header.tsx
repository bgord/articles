import * as bg from "@bgord/ui";
import { NewspaperArticleCountMax } from "../../modules/newspapers/value-objects/newspaper-article-count";
import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";
import { InboxRefresh } from "./inbox-refresh";
import { NewspaperStart } from "./newspaper-start";

export function InboxHeader() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();

  return (
    <div data-stack="y" {...ui.Gap.inline}>
      <div data-cross="center" data-stack="x">
        <h1 data-cross="center" data-grow="1" data-stack="x">
          {t("app.inbox")}

          {articles.count > 0 && <ui.HeadingCount count={articles.count} />}
        </h1>

        <InboxRefresh data-visible="hover" />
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
