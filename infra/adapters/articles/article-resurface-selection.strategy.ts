import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import type { EnvironmentResultType } from "+infra/env";

export function createArticleResurfaceSelection(
  Env: EnvironmentResultType,
): Articles.Services.ArticleResurfaceSelectionStrategy {
  return {
    [bg.NodeEnvironmentEnum.local]: new Articles.Services.ArticleResurfaceSelectionRandomStrategy(
      new bg.RandomnessMathStrategy(),
    ),
    [bg.NodeEnvironmentEnum.test]: new Articles.Services.ArticleResurfaceSelectionOldestStrategy(),
    [bg.NodeEnvironmentEnum.staging]: new Articles.Services.ArticleResurfaceSelectionOldestStrategy(),
    [bg.NodeEnvironmentEnum.production]: new Articles.Services.ArticleResurfaceSelectionRandomStrategy(
      new bg.RandomnessMathStrategy(),
    ),
  }[Env.type];
}
