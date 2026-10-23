import * as bg from "@bgord/ui";
import { inboxRoute } from "../router";

export function InboxHeader() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();

  return (
    <h1 data-cross="center" data-stack="x">
      {t("app.inbox")}

      {articles.data.length > 0 && (
        <span
          data-color="neutral-500"
          data-fs="base"
          data-fw="medium"
          data-lh="none"
          data-ml="2"
          data-transform="font-variant-numeric"
        >
          {articles.data.length}
        </span>
      )}
    </h1>
  );
}
