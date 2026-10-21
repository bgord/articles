import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Articles.Ports.ArticleRepositoryPort;
};

export const handleArticleRestoreCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleRestoreCommandType) => {
    const article = await deps.repo.load(command.payload.articleId);
    command.revision.validate(article.revision.value);
    article.restore(command.payload.requesterId);
    await deps.repo.save(article);
  };
