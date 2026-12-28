import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import * as ui from "../components";
import { ArticleUndoContext, useArticleUndoState } from "../hooks/use-article-undo";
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
  const undo = useArticleUndoState();

  bg.useOnVisible(() => router.invalidate({ filter: (match) => match.routeId === inboxRoute.id }));

  // Badges set by earlier versions stay on the installed app icon until cleared
  useEffect(() => {
    if ("clearAppBadge" in navigator && "Notification" in window && Notification.permission === "granted") {
      void navigator.clearAppBadge();
    }
  }, []);

  return (
    <NewspaperContext.Provider value={newspaper}>
      <ArticleUndoContext.Provider value={undo}>
        <ui.PullToRefresh
          onRefresh={() =>
            router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true })
          }
        >
          <ui.Main>
            <InboxHeader />

            {!newspaper.active && <ArticleAdd />}

            <InboxEmpty />

            <InboxArticles />

            <NewspaperFooter />
          </ui.Main>
        </ui.PullToRefresh>
      </ArticleUndoContext.Provider>
    </NewspaperContext.Provider>
  );
}
