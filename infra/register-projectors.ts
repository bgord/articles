import type { BootstrapType } from "+infra/bootstrap";
import * as Projections from "+infra/projections";

export function registerProjectors({ Adapters, Tools }: Pick<BootstrapType, "Adapters" | "Tools">) {
  const deps = { ...Adapters.System, ...Tools };

  new Projections.PreferencesProjector({ ...deps, PreferenceWriter: Adapters.Preferences.PreferenceWriter });
  new Projections.ArticlesProjector(deps);
  new Projections.ArticleTitleBlacklistProjector(deps);
  new Projections.ArticleHostBlacklistProjector(deps);
  new Projections.SourcesProjector(deps);
  new Projections.NewspaperReservationsProjector(deps);
  new Projections.StatisticsProjector(deps);
  new Projections.WeeklySummariesProjector(deps);
  new Projections.AssessmentsProjector({ ...deps, InterestModel: Adapters.Assessments.InterestModel });
}
