import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import type { BootstrapType } from "+infra/bootstrap";
import { addArticle } from "./articles";
import type * as fixtures from "./fixtures";

type NewspaperFixture = (typeof fixtures.subscriber.newspapers)[number];

export async function addNewspaper(
  di: BootstrapType,
  userId: Auth.VO.UserIdType,
  newspaper: NewspaperFixture,
) {
  const deps = { ...di.Adapters.System, ...di.Tools };

  const newspaperId = v.parse(Newspapers.VO.NewspaperId, di.Adapters.System.IdProvider.generate());
  const stream = Newspapers.VO.NewspaperStream.of(newspaperId);

  const articles: Array<{ articleId: Articles.VO.ArticleIdType; skipped: boolean }> = [];

  for (const article of newspaper.articles) {
    articles.push({ articleId: await addArticle(di, userId, article, null), skipped: article.skipped });
  }

  const articleIds = articles.map((article) => article.articleId);

  await di.Tools.EventStore.save([
    bg.event(Newspapers.Events.NewspaperScheduledEvent, stream, { newspaperId, articleIds, userId }, deps),
  ]);

  if (newspaper.status === "sent") {
    const included = articles.filter((article) => !article.skipped).map((article) => article.articleId);

    await di.Tools.EventStore.save([
      bg.event(
        Newspapers.Events.NewspaperSentEvent,
        stream,
        { newspaperId, articleIds: included, userId },
        deps,
      ),
    ]);
  }

  if (newspaper.status === "failed") {
    const reason = Newspapers.VO.NewspaperFailureReasonOptions[newspaper.reason];

    await di.Tools.EventStore.save([
      bg.event(Newspapers.Events.NewspaperFailedEvent, stream, { newspaperId, userId, reason }, deps),
    ]);
  }
}
