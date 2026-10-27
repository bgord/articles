import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import * as ui from "../components";
import { NewspaperContext, useNewspaperState } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";
import { ArticleAdd } from "../sections/article-add";
import { InboxArticles } from "../sections/inbox-articles";
import { InboxEmpty } from "../sections/inbox-empty";
import { InboxHeader } from "../sections/inbox-header";
import { NewspaperFooter } from "../sections/newspaper-footer";

export function Inbox() {
  const router = useRouter();
  const newspaper = useNewspaperState();

  bg.useOnVisible(() => router.invalidate({ filter: (match) => match.routeId === inboxRoute.id }));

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
