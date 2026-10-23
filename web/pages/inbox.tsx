import * as ui from "../components";
import { ArticleAdd } from "../sections/article-add";
import { InboxArticles } from "../sections/inbox-articles";
import { InboxEmpty } from "../sections/inbox-empty";
import { InboxHeader } from "../sections/inbox-header";

export function Inbox() {
  return (
    <ui.Main>
      <InboxHeader />

      <ArticleAdd />

      <InboxEmpty />

      <InboxArticles />
    </ui.Main>
  );
}
