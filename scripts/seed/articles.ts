import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import type { BootstrapType } from "+infra/bootstrap";
import { setArticleClickbait } from "./assessments";
import { now, withClock } from "./clock";

type ArticleCounts = { read: number; delivered: number; dismissed: number; unread: number };

const SPACING = tools.Duration.Hours(6);

export async function addSourceArticles(
  di: BootstrapType,
  userId: Auth.VO.UserIdType,
  source: {
    id: string;
    url: string;
    newestAgo: number;
    articles: ArticleCounts;
    clickbait: { assessed: number; clickbait: number };
  },
) {
  const deps = { ...di.Adapters.System, ...di.Tools };

  const statuses = [
    ...Array(source.articles.read).fill("read"),
    ...Array(source.articles.delivered).fill("delivered"),
    ...Array(source.articles.dismissed).fill("dismissed"),
    ...Array(source.articles.unread).fill("unread"),
  ];

  for (const [index, status] of statuses.entries()) {
    const ago = tools.Duration.Ms(source.newestAgo + index * SPACING.ms);

    await withClock(new bg.ClockFixedAdapter(now.subtract(ago)), async () => {
      const articleId = v.parse(Articles.VO.ArticleId, di.Adapters.System.IdProvider.generate());

      const add = bg.command(
        Articles.Commands.ArticleAddCommand,
        {
          payload: {
            articleId,
            url: v.parse(Articles.VO.ArticleUrlValue, new URL(`/posts/${index + 1}`, source.url).href),
            source: {
              type: Articles.VO.ArticleSourceTypeEnum.rss,
              sourceId: v.parse(Sources.VO.SourceId, source.id),
            },
            userId,
          },
        },
        deps,
      );

      await di.Tools.CommandBus.emit(add);

      if (index < source.clickbait.assessed) {
        await setArticleClickbait(di, userId, articleId, index < source.clickbait.clickbait);
      }

      if (status === "unread") return;

      const { revision } = await di.Adapters.Articles.ArticleRepository.load(articleId);

      if (status === "read") {
        const read = bg.command(
          Articles.Commands.ArticleReadCommand,
          { revision, payload: { articleId, requesterId: userId } },
          deps,
        );

        await di.Tools.CommandBus.emit(read);
      }

      if (status === "dismissed") {
        const dismiss = bg.command(
          Articles.Commands.ArticleDismissCommand,
          { revision, payload: { articleId, requesterId: userId } },
          deps,
        );

        await di.Tools.CommandBus.emit(dismiss);
      }

      if (status === "delivered") {
        const deliver = bg.command(
          Articles.Commands.ArticleDeliverCommand,
          { payload: { articleId, requesterId: userId } },
          deps,
        );

        await di.Tools.CommandBus.emit(deliver);
      }
    });
  }
}

export async function addTitleBlacklistToken(di: BootstrapType, userId: Auth.VO.UserIdType, token: string) {
  const deps = { ...di.Adapters.System, ...di.Tools };

  const command = bg.command(
    Articles.Commands.ArticleTitleBlacklistTokenAddCommand,
    { payload: { token: v.parse(Articles.VO.ArticleTitleToken, token), userId } },
    deps,
  );

  await di.Tools.CommandBus.emit(command);
}

export async function addHostBlacklistHost(di: BootstrapType, userId: Auth.VO.UserIdType, host: string) {
  const deps = { ...di.Adapters.System, ...di.Tools };

  const command = bg.command(
    Articles.Commands.ArticleHostBlacklistHostAddCommand,
    { payload: { host: v.parse(Articles.VO.ArticleHost, host), userId } },
    deps,
  );

  await di.Tools.CommandBus.emit(command);
}

export async function addArticle(
  di: BootstrapType,
  userId: Auth.VO.UserIdType,
  article: { url: string; commentsUrl?: string },
  sourceId: string | null,
) {
  const deps = { ...di.Adapters.System, ...di.Tools };

  const articleId = v.parse(Articles.VO.ArticleId, di.Adapters.System.IdProvider.generate());

  const command = bg.command(
    Articles.Commands.ArticleAddCommand,
    {
      payload: {
        articleId,
        url: v.parse(Articles.VO.ArticleUrlValue, article.url),
        commentsUrl: article.commentsUrl
          ? v.parse(Articles.VO.ArticleUrlValue, article.commentsUrl)
          : undefined,
        source: sourceId
          ? { type: Articles.VO.ArticleSourceTypeEnum.rss, sourceId: v.parse(Sources.VO.SourceId, sourceId) }
          : { type: Articles.VO.ArticleSourceTypeEnum.web },
        userId,
      },
    },
    deps,
  );

  await di.Tools.CommandBus.emit(command);

  return articleId;
}
