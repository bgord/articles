import * as bg from "@bgord/ui";
import * as ui from "../components";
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
    <ui.IconButton
      aria-label={t("inbox.newspaper.cta")}
      onClick={bg.exec([undo.clear, newspaper.open])}
      title={t("inbox.newspaper.cta")}
    >
      <Newspaper data-size="sm" />
    </ui.IconButton>
  );
}
