import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Articles from "+articles";
import * as Preferences from "+preferences";
import { ArticleRestoreCommand } from "../commands/ARTICLE_RESTORE_COMMAND";

type Dependencies = {
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleRestoreCommandType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  ArticleResurfacingOHQ: Preferences.OHQ.ArticleResurfacingOHQ;
  ListArticleResurfaceCandidatesQuery: Articles.Queries.ListArticleResurfaceCandidates;
  ArticleResurfaceSelection: Articles.Services.ArticleResurfaceSelectionStrategy;
};

export const ArticleResurfaceJobHandler =
  (deps: Dependencies) =>
  async (job: Articles.Jobs.ArticleResurfaceJobType): Promise<void> => {
    const preference = await deps.ArticleResurfacingOHQ.get(job.payload.userId);
    if (preference === Preferences.VO.ArticleResurfacingOptions.off) return;

    const day = tools.Day.fromIsoId(job.payload.day);
    const candidates = await deps.ListArticleResurfaceCandidatesQuery.execute(job.payload.userId, day);
    const selected = deps.ArticleResurfaceSelection.select(candidates);

    for (const candidate of selected) {
      const command = bg.command(
        ArticleRestoreCommand,
        {
          revision: new tools.Revision(candidate.revision),
          payload: { articleId: candidate.articleId, requesterId: job.payload.userId },
        },
        deps,
      );

      try {
        await deps.CommandBus.emit(command);
      } catch {}
    }
  };
