import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleUrlIsUniqueAmongUnread } from "../invariants/article-url-is-unique-among-unread";
import { ArticleStatusEnum } from "../value-objects/article-status";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Articles.Ports.ArticleRepositoryPort;
  GetArticleUrlForOwnerCountQuery: Articles.Queries.GetArticleUrlForOwnerCount;
};

export const handleArticleRestoreCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleRestoreCommandType) => {
    const article = await deps.repo.load(command.payload.articleId);
    command.revision.validate(article.revision.value);
    article.restore(command.payload.requesterId);

    const count = await deps.GetArticleUrlForOwnerCountQuery.execute(
      command.payload.requesterId,
      article.url,
      ArticleStatusEnum.unread,
    );
    ArticleUrlIsUniqueAmongUnread.enforce({ count });

    await deps.repo.save(article);
  };
