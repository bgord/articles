import * as ui from "../components";
import { NewspaperContext, useNewspaperState } from "../hooks/use-newspaper";
import { ArticleAdd } from "../sections/article-add";
import { InboxArticles } from "../sections/inbox-articles";
import { InboxEmpty } from "../sections/inbox-empty";
import { InboxHeader } from "../sections/inbox-header";
import { NewspaperFooter } from "../sections/newspaper-footer";

export function Inbox() {
  const newspaper = useNewspaperState();

  return (
    <NewspaperContext.Provider value={newspaper}>
      <ui.Main>
        <InboxHeader />

        {!newspaper.active && <ArticleAdd />}

        <InboxEmpty />

        <InboxArticles />

        <NewspaperFooter />
      </ui.Main>
    </NewspaperContext.Provider>
  );
}
