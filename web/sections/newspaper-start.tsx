import * as bg from "@bgord/ui";
import { useArticleUndo } from "../hooks/use-article-undo";
import { useNewspaper } from "../hooks/use-newspaper";
import { Newspaper } from "../icons";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function NewspaperStart() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();
  const undo = useArticleUndo();

  const available = articles.data.entries.length > 0 && !newspaper.active;

  bg.useShortcuts({
    [ShortcutDefinitions.StartNewspaper.trigger]: (event) => {
      event.preventDefault();
      if (!available) return;

      undo.clear();
      newspaper.open();
    },
  });

  if (!available) return null;

  return (
    <button
      className="c-button"
      data-variant="ghost"
      onClick={bg.exec([undo.clear, newspaper.open])}
      type="button"
    >
      <Newspaper data-size="sm" />
      {t("inbox.newspaper.cta")}
    </button>
  );
}
