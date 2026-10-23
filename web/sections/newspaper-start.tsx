import * as bg from "@bgord/ui";
import { Newspaper } from "lucide-react";
import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";

export function NewspaperStart() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();

  if (!articles.actions.newspaperSend.available) return null;
  if (articles.data.length === 0 || newspaper.active) return null;

  return (
    <button
      className="c-button"
      data-ml="auto"
      data-variant="secondary"
      onClick={newspaper.open}
      type="button"
    >
      <Newspaper data-size="sm" />
      {t("inbox.newspaper.cta")}
    </button>
  );
}
