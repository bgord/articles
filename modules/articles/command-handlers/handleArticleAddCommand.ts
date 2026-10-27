// cSpell:ignore metatags
import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { Article } from "../aggregates/article";
import { ArticleHostNotBlacklisted } from "../invariants/article-host-not-blacklisted";
import { ArticleTitleNotBlacklisted } from "../invariants/article-title-not-blacklisted";
import { ArticleUrlIsUnique } from "../invariants/article-url-is-unique";
import { ArticleUrlIsUniqueAmongUnread } from "../invariants/article-url-is-unique-among-unread";
import { ArticleTitleTokenizer } from "../services/article-title-tokenizer";
import type { ArticleUrlNormalizerStrategy } from "../services/article-url-normalizer.strategy";
import { ArticleUrlParts } from "../services/article-url-parts";
import { ArticleSourceTypeEnum } from "../value-objects/article-source-type";
import { ArticleStatusEnum } from "../value-objects/article-status";
import { ArticleUrl } from "../value-objects/article-url";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  repo: Articles.Ports.ArticleRepositoryPort;
  MetatagsScraper: Articles.Ports.MetatagsScraperPort;
  ArticleUrlNormalizer: ArticleUrlNormalizerStrategy;
  GetArticleUrlForOwnerCountQuery: Articles.Queries.GetArticleUrlForOwnerCount;
  ListArticleHostBlacklistQuery: Articles.Queries.ListArticleHostBlacklist;
  ListArticleTitleBlacklistQuery: Articles.Queries.ListArticleTitleBlacklist;
};

const uniqueness: Record<
  ArticleSourceTypeEnum,
  {
    status: ArticleStatusEnum | undefined;
    invariant: typeof ArticleUrlIsUnique | typeof ArticleUrlIsUniqueAmongUnread;
  }
> = {
  [ArticleSourceTypeEnum.web]: { status: ArticleStatusEnum.unread, invariant: ArticleUrlIsUniqueAmongUnread },
  [ArticleSourceTypeEnum.rss]: { status: undefined, invariant: ArticleUrlIsUnique },
};

export const handleArticleAddCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleAddCommandType) => {
    const url = ArticleUrl.fromString(command.payload.url, deps.ArticleUrlNormalizer);
    const { status, invariant } = uniqueness[command.payload.source.type];

    const count = await deps.GetArticleUrlForOwnerCountQuery.execute(
      command.payload.userId,
      url.get(),
      status,
    );

    invariant.enforce({ count });

    const hostBlacklist = await deps.ListArticleHostBlacklistQuery.execute(command.payload.userId);

    ArticleHostNotBlacklisted.enforce({
      host: ArticleUrlParts.from(url.get()).host,
      blacklist: hostBlacklist.data.map((item) => item.host),
    });

    const metatags = await deps.MetatagsScraper.scrape(url);
    const blacklist = await deps.ListArticleTitleBlacklistQuery.execute(command.payload.userId);

    ArticleTitleNotBlacklisted.enforce({
      tokens: ArticleTitleTokenizer.tokenize(metatags.title),
      blacklist: blacklist.data.map((item) => item.token),
    });

    const article = Article.add(
      command.payload.articleId,
      url,
      command.payload.commentsUrl,
      metatags.title,
      metatags.description,
      metatags.readingTime,
      command.payload.source,
      command.payload.userId,
      deps,
    );

    await deps.repo.save(article);
  };
