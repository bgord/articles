import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleUrlIsUniqueAmongUnread } from "../invariants/article-url-is-unique-among-unread";
import { ArticleStatusEnum } from "../value-objects/article-status";
import { ArticleUrl } from "../value-objects/article-url";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Articles.Ports.ArticleRepositoryPort;
  GetArticleUrlForUserCountQuery: Articles.Queries.GetArticleUrlForUserCount;
};

export const handleArticleRestoreCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleRestoreCommandType) => {
    const article = await deps.repo.load(command.payload.articleId);
    command.revision.validate(article.revision.value);
    article.restore(command.payload.requesterId);

    const count = await deps.GetArticleUrlForUserCountQuery.execute(
      command.payload.requesterId,
      ArticleUrl.fromValue(article.url).equivalents(),
      ArticleStatusEnum.unread,
    );
    ArticleUrlIsUniqueAmongUnread.enforce({ count });

    await deps.repo.save(article);
  };
