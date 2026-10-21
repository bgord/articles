import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Articles.Ports.ArticleRepositoryPort;
};

export const handleArticleOpenCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleOpenCommandType) => {
    const article = await deps.repo.load(command.payload.articleId);
    article.open(command.payload.target, command.payload.requesterId);
    await deps.repo.save(article);
  };
