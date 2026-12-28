import * as bg from "@bgord/ui";
import { NewspaperArticleCountMax } from "../../modules/newspapers/value-objects/newspaper-article-count";
import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";
import { InboxRefresh } from "./inbox-refresh";
import { NewspaperStart } from "./newspaper-start";

export function InboxHeader() {
  const t = bg.useTranslations();
  const newspaper = useNewspaper();

  return (
    <div data-stack="y" {...ui.Gap.inline}>
      <div data-cross="center" data-stack="x">
        <h1 data-grow="1">{t("app.inbox")}</h1>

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
