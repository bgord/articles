import * as bg from "@bgord/ui";
import { Newspaper } from "lucide-react";
import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function NewspaperStart() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();

  const available =
    articles.actions.newspaperSend.available && articles.data.entries.length > 0 && !newspaper.active;

  bg.useShortcuts({
    [ShortcutDefinitions.StartNewspaper.trigger]: (event) => {
      event.preventDefault();
      if (available) newspaper.open();
    },
  });

  if (!available) return null;

  return (
    <button className="c-button" data-ml="auto" data-variant="ghost" onClick={newspaper.open} type="button">
      <Newspaper data-size="sm" />
      {t("inbox.newspaper.cta")}
    </button>
  );
}
