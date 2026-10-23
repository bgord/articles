import * as bg from "@bgord/ui";
import * as ui from "../components";
import { inboxRoute } from "../router";

export function InboxHeader() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();

  return (
    <h1 data-cross="baseline" data-stack="x" {...ui.Gap.cluster}>
      {t("app.inbox")}

      {articles.data.length > 0 && (
        <span data-color="neutral-500" data-fs="base" data-fw="medium">
          {articles.data.length}
        </span>
      )}
    </h1>
  );
}
