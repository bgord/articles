import * as bg from "@bgord/ui";
import { inboxRoute } from "../router";

export function InboxHeader() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();

  return (
    <h1>
      {t("app.inbox")}

      {articles.data.length > 0 && (
        <span data-color="neutral-500" data-fs="base" data-fw="medium" data-lh="none" data-ml="2">
          {articles.data.length}
        </span>
      )}
    </h1>
  );
}
