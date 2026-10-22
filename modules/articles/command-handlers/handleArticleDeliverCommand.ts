import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Articles.Ports.ArticleRepositoryPort;
};

export const handleArticleDeliverCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleDeliverCommandType) => {
    const article = await deps.repo.load(command.payload.articleId);
    article.deliver(command.payload.newspaperId, command.payload.requesterId);
    await deps.repo.save(article);
  };
