import * as bg from "@bgord/ui";
import { NewspaperStart } from "./newspaper-start";

export function InboxHeader() {
  const t = bg.useTranslations();

  return (
    <div data-cross="center" data-stack="x">
      <h1 data-grow="1">{t("app.inbox")}</h1>

      <NewspaperStart />
    </div>
  );
}
